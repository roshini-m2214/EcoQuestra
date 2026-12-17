import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const publicDir = path.join(rootDir, 'public');
const imagesDir = path.join(publicDir, 'images', 'chennai');

console.log('1/3 Building compiled CSS via Vite...');
execSync('npx vite build', { stdio: 'inherit', cwd: rootDir });

// Locate compiled CSS file in dist/assets
const assetsDir = path.join(distDir, 'assets');
const cssFiles = fs
  .readdirSync(assetsDir)
  .filter((f) => f.endsWith('.css'))
  .map((f) => fs.readFileSync(path.join(assetsDir, f), 'utf8'));
const combinedCss = cssFiles.join('\n');

// Inline all 8 Chennai photos so file:// standalone HTML works offline
const inlineImages = {};
if (fs.existsSync(imagesDir)) {
  for (const file of fs.readdirSync(imagesDir)) {
    if (file.endsWith('.jpg') || file.endsWith('.png')) {
      const b64 = fs.readFileSync(path.join(imagesDir, file)).toString('base64');
      inlineImages[`/images/chennai/${file}`] = `data:image/jpeg;base64,${b64}`;
    }
  }
}

console.log('2/3 Bundling single-file IIFE React app via esbuild...');

// Plugin to convert dynamic imports into static imports for pure IIFE file:// support
const staticForStandalonePlugin = {
  name: 'static-for-standalone',
  setup(build) {
    build.onLoad({ filter: /src\/App\.tsx$/ }, async (args) => {
      let src = await fs.promises.readFile(args.path, 'utf8');
      src = src.replace(
        /const ChennaiMapWorkspace = lazy\([\s\S]*?\);\n/,
        `import { ChennaiMapWorkspace } from './components/map/ChennaiMapWorkspace';\n`
      );
      return { contents: src, loader: 'tsx' };
    });

    build.onLoad({ filter: /src\/services\/exportService\.ts$/ }, async (args) => {
      let src = await fs.promises.readFile(args.path, 'utf8');
      src =
        `import * as XLSX from 'xlsx';\nimport { jsPDF } from 'jspdf';\n` +
        src
          .replace(`const XLSX = await import('xlsx');`, '')
          .replace(`const { jsPDF } = await import('jspdf');`, '');
      return { contents: src, loader: 'ts' };
    });

    // Ignore CSS imports in JS bundle because compiled Tailwind + Leaflet CSS is inlined in <style>
    build.onLoad({ filter: /\.css$/ }, () => ({ contents: '', loader: 'js' }));
  },
};

const result = await esbuild.build({
  entryPoints: [path.join(rootDir, 'src', 'main.tsx')],
  bundle: true,
  minify: true,
  format: 'iife',
  write: false,
  jsx: 'automatic',
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  plugins: [staticForStandalonePlugin],
});

const jsBundle = result.outputFiles[0].text;
// Escape closing </script> tags safely inside inline script
const safeJsBundle = jsBundle.replace(/<\/script>/gi, '<\\/script>');
const safeCss = combinedCss.replace(/<\/style>/gi, '<\\/style>');

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>EcoQuestra — Clean Chennai Together</title>
    <meta name="description" content="Chennai civic pollution reporting and cleanup coordination platform connecting citizens and municipal authority teams." />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700;12..96,800&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
    <style>${safeCss}</style>
  </head>
  <body>
    <div id="root"></div>
    <script>window.__ECOQUESTRA_INLINE_IMAGES__ = ${JSON.stringify(inlineImages)};</script>
    <script>${safeJsBundle}</script>
  </body>
</html>
`;

const outPath = path.join(publicDir, 'ecoquestra.html');
fs.writeFileSync(outPath, html, 'utf8');
const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
console.log(`3/3 Wrote standalone browser HTML: ${outPath} (${kb} KB)`);
