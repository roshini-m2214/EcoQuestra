import React from 'react';
import { ArrowRight, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { MagneticButton } from '../ui/MagneticButton';
import { PhotoTile } from '../ui/PhotoTile';
import { SquashThemeToggle } from '../ui/SquashThemeToggle';
import { useTilt3D } from '../ui/useTilt3D';

interface LandingScreenProps {
  theme: 'light' | 'dark';
  onToggleTheme: (origin: { x: number; y: number }) => void;
  onStartIntro: () => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({
  theme,
  onToggleTheme,
  onStartIntro,
}) => {
  const heroTilt = useTilt3D(6);

  return (
    <div className="min-h-[100dvh] flex flex-col justify-between bg-[#EDF6F9] text-[#1D3557] dark:bg-[#2F3E46] dark:text-[#CAD2C5] eq-smooth-scroll">
      {/* Top Bar */}
      <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-[#006D77] dark:bg-[#52796F] text-[#F1FAEE] flex items-center justify-center font-display font-bold text-lg shadow-sm">
            E
          </div>
          <span className="font-display text-xl font-bold tracking-tight whitespace-nowrap">
            EcoQuestra
          </span>
        </div>

        <SquashThemeToggle theme={theme} onToggle={onToggleTheme} />
      </header>

      {/* Main Focal Hero */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 py-6 sm:py-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium text-[#457B9D] dark:text-[#84A98C] mb-3 tracking-wide">
              Greater Chennai Civic Network · Ward-Level Cleanup
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.06] tracking-tight text-balance">
              EcoQuestra
            </h1>

            <p className="mt-4 text-base sm:text-lg text-[#457B9D] dark:text-[#CAD2C5]/85 max-w-xl leading-relaxed">
              Spot street pollution across Chennai, pin the exact meter on the map, and watch municipal squads clear it with verified before-and-after proof.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <MagneticButton
                onClick={onStartIntro}
                className="px-7 py-3.5 rounded-2xl font-display font-semibold text-base sm:text-lg shadow-lg
                  bg-[#006D77] hover:bg-[#005760] text-[#F1FAEE] shadow-[#006D77]/25
                  dark:bg-[#52796F] dark:hover:bg-[#659185] dark:text-[#F1FAEE] dark:shadow-black/30"
              >
                <span>Clean Your City</span>
                <ArrowRight className="w-5 h-5" />
              </MagneticButton>
            </div>

            {/* Clean unboxed metadata row (zero pills) */}
            <div className="mt-8 pt-6 border-t border-[#A8DADC]/70 dark:border-[#52796F]/70 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#457B9D] dark:text-[#84A98C]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#006D77] dark:text-[#84A98C]" />
                Chennai-Only GPS Precision
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#006D77] dark:text-[#84A98C]" />
                Auto Face & Plate Privacy Blur
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#E29578]" />
                24h Live Map Turnaround
              </span>
            </div>
          </div>

          {/* Right Live 3D Tilt Chennai Collage Card */}
          <div className="lg:col-span-6 flex items-stretch">
            <div
              ref={heroTilt.ref}
              onPointerMove={heroTilt.onPointerMove}
              onPointerLeave={heroTilt.onPointerLeave}
              className="w-full rounded-3xl p-4 sm:p-5 border shadow-xl will-change-transform
                bg-[#F1FAEE] border-[#A8DADC]
                dark:bg-[#354F52] dark:border-[#52796F] flex flex-col gap-3"
            >
              <div className="relative flex-1 min-h-[210px] sm:min-h-[260px] rounded-2xl overflow-hidden">
                <PhotoTile
                  src="/images/chennai/marina-coast.jpg"
                  alt="Marina Beach promenade in Chennai"
                  area="Marina Coast · Zone 9"
                  fallbackColor="#006D77"
                  className="w-full h-full"
                  showAreaCaption
                />
              </div>

              <div className="grid grid-cols-2 gap-3 h-32 sm:h-36">
                <PhotoTile
                  src="/images/chennai/mylapore-tank.jpg"
                  alt="Mylapore temple tank in Chennai"
                  area="Mylapore"
                  fallbackColor="#457B9D"
                  className="w-full h-full rounded-2xl"
                  showAreaCaption
                />
                <PhotoTile
                  src="/images/chennai/adyar-avenue.jpg"
                  alt="Tree-lined street in Adyar Chennai"
                  area="Adyar Avenue"
                  fallbackColor="#52796F"
                  className="w-full h-full rounded-2xl"
                  showAreaCaption
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-4 text-xs text-[#457B9D] dark:text-[#84A98C] flex flex-wrap items-center justify-between gap-2">
        <span>Chennai Civic Cleanliness Initiative</span>
        <div className="flex items-center gap-4">
          <a
            href="/ecoquestra.html"
            download="ecoquestra.html"
            className="font-semibold text-[#006D77] dark:text-[#84A98C] hover:underline"
          >
            Download Standalone HTML
          </a>
          <span aria-hidden="true">·</span>
          <span>OpenStreetMap · Live Ward Routing</span>
        </div>
      </footer>
    </div>
  );
};
