# EcoQuestra

**Live Demo:** [https://eco-questra.vercel.app](https://eco-questra.vercel.app)

EcoQuestra is a mobile-first civic pollution reporting and cleanup coordination web application built exclusively for **Chennai**. Citizens capture street-level pollution on live camera within 100 m of GPS, while Greater Chennai Corporation authority teams dispatch area squads, update work status, and verify cleanups with live-camera before-and-after proof.

## Features

- **Landing & Portfolio Intro**
  - Magnetic **Clean Your City** call-to-action button with pointer-reactive motion.
  - Skippable under-4-second vertical column scroll and centre-photo zoom intro transitioning into the continuous diagonal Chennai collage header.
- **Live Chennai Map (`react-leaflet` + OpenStreetMap)**
  - Strictly bounded to Greater Chennai with photo markers paired with explicit severity labels (**Critical**, **Moderate**, **Low**).
  - Expanding place search (search on `Enter`) to fly directly to Chennai neighbourhoods and landmarks.
  - Origin-aware navigation menu and squash light/night theme toggle with radial wipe.
- **Citizen Workflow**
  - **Upload Image:** Live camera capture with *"Faces and number plates will be blurred"* banner, 100 m GPS map pin picker, category/severity selection, hold-to-upload interaction, and automatic date/time/day saving.
  - **My Activity:** Tap-pill status tabs, swipe-left and button actions for editing (original photo locked) and deleting (collapse animation with Undo toast; deletion locked once work starts).
  - **Profile & Guide:** Chennai-wide contributor leaderboard with rolling number odometers and a bottom-right citizen guide chatbot.
- **Authority Workflow**
  - **Reports:** Category tap pills, Chennai area directory, date filter, and nearby landmark radius filter.
  - **Teams:** Corporation squads (e.g., *Perambur Corporation Team*) with one-tap assignment notifications and AI automatic / manual alert indicators.
  - **Live Cleanup Verification:** Clicking a map marker supports *Start work*, live-camera-only *Upload clean photo*, and an interactive **Before / After** comparison slider.
- **History & Exports**
  - Resolved reports remain on the live map for 24 hours and stay archived in **History** with month filtering and **Excel (`.xlsx`)**, **Word (`.doc`)**, and **PDF (`.pdf`)** downloads.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4
- **Mapping:** Leaflet & `react-leaflet` (OpenStreetMap & CARTO tiles)
- **Icons & Exports:** `lucide-react`, `xlsx`, `jspdf`

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Generate the self-contained offline browser HTML (`public/ecoquestra.html`):

```bash
node scripts/build-standalone.mjs
```
