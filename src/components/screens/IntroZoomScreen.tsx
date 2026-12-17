import React, { useEffect, useState } from 'react';
import { FastForward } from 'lucide-react';
import { CHENNAI_COLLAGE_PHOTOS } from '../../services/mockData';
import { PhotoTile } from '../ui/PhotoTile';

interface IntroZoomScreenProps {
  onComplete: () => void;
}

type IntroPhase = 'scroll' | 'zoom' | 'dock';

export const IntroZoomScreen: React.FC<IntroZoomScreenProps> = ({ onComplete }) => {
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState<IntroPhase>('scroll');

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setStarted(true);
      setPhase('zoom');
      const quick = window.setTimeout(onComplete, 900);
      return () => window.clearTimeout(quick);
    }

    // Trigger initial GPU scroll on the very next paint frame
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => setStarted(true));
    });

    // 1.4s: middle column finishes scrolling to the bottom -> centre image zooms in + text fades in
    const zoomTimer = window.setTimeout(() => setPhase('zoom'), 1400);
    // 2.55s: text glides smoothly upward toward Home header position
    const dockTimer = window.setTimeout(() => setPhase('dock'), 2550);
    // 3.35s: transition cleanly into Home (< 4s total)
    const doneTimer = window.setTimeout(() => onComplete(), 3350);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(zoomTimer);
      window.clearTimeout(dockTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  const leftCol = [
    CHENNAI_COLLAGE_PHOTOS[1],
    CHENNAI_COLLAGE_PHOTOS[3],
    CHENNAI_COLLAGE_PHOTOS[5],
    CHENNAI_COLLAGE_PHOTOS[6],
    CHENNAI_COLLAGE_PHOTOS[2],
  ];

  // Middle column: index 3 (after 3 top tiles scroll down) lands dead-center when translateY reaches 0
  const middleTopTiles = [
    CHENNAI_COLLAGE_PHOTOS[4],
    CHENNAI_COLLAGE_PHOTOS[6],
    CHENNAI_COLLAGE_PHOTOS[2],
  ];
  const centerHeroPhoto = CHENNAI_COLLAGE_PHOTOS[0]; // Marina Coast
  const middleBottomTile = CHENNAI_COLLAGE_PHOTOS[1];

  const rightCol = [
    CHENNAI_COLLAGE_PHOTOS[7],
    CHENNAI_COLLAGE_PHOTOS[4],
    CHENNAI_COLLAGE_PHOTOS[2],
    CHENNAI_COLLAGE_PHOTOS[3],
    CHENNAI_COLLAGE_PHOTOS[5],
  ];

  const isZoomOrDock = phase === 'zoom' || phase === 'dock';

  return (
    <div className="fixed inset-0 z-[1200] overflow-hidden bg-[#1D3557] dark:bg-[#2F3E46] select-none">
      {/* Skip Intro Button (44px+ touch target) */}
      <button
        type="button"
        onClick={onComplete}
        className="fixed top-4 right-4 z-50 min-h-[44px] px-4 py-2 rounded-2xl inline-flex items-center gap-2 text-xs sm:text-sm font-semibold
          bg-[#F1FAEE]/95 hover:bg-white text-[#1D3557] shadow-lg cursor-pointer transition-transform active:scale-95"
      >
        <span>Skip Intro</span>
        <FastForward className="w-4 h-4 text-[#006D77]" />
      </button>

      {/* 3-Column Portfolio Grid */}
      <div className="absolute inset-0 grid grid-cols-3 gap-3 sm:gap-5 px-3 sm:px-8 items-center">
        {/* Left Column (scrolls upward smoothly, fades out on zoom) */}
        <div
          className="h-full overflow-hidden flex items-start will-change-transform"
          style={{
            opacity: isZoomOrDock ? 0 : 1,
            transition: 'opacity 480ms ease',
          }}
        >
          <div
            className="w-full flex flex-col gap-3 sm:gap-5 will-change-transform"
            style={{
              transform: started
                ? 'translate3d(0, -34dvh, 0)'
                : 'translate3d(0, 4dvh, 0)',
              transition: 'transform 1400ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {leftCol.map((item, idx) => (
              <PhotoTile
                key={`left-${idx}`}
                src={item.src}
                alt={item.alt}
                area={item.area}
                fallbackColor={item.fallbackColor}
                accentColor={item.accentColor}
                className="w-full h-[32dvh] rounded-2xl shrink-0"
              />
            ))}
          </div>
        </div>

        {/* Middle Column (scrolls downward to the bottom, then its centre tile zooms to fill screen) */}
        <div className="relative h-full flex items-center justify-center">
          <div
            className="w-full flex flex-col items-center gap-3 sm:gap-5 will-change-transform"
            style={{
              // Starts shifted up by 70dvh so tiles scroll smoothly DOWN to the bottom,
              // resting with centerHeroPhoto right at the vertical center (0dvh).
              transform: started
                ? 'translate3d(0, -37dvh, 0)'
                : 'translate3d(0, -108dvh, 0)',
              transition: 'transform 1400ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* Tiles above the centre hero */}
            <div
              className="w-full flex flex-col gap-3 sm:gap-5"
              style={{
                opacity: isZoomOrDock ? 0 : 1,
                transition: 'opacity 320ms ease',
              }}
            >
              {middleTopTiles.map((item, idx) => (
                <PhotoTile
                  key={`mid-top-${idx}`}
                  src={item.src}
                  alt={item.alt}
                  area={item.area}
                  fallbackColor={item.fallbackColor}
                  accentColor={item.accentColor}
                  className="w-full h-[34dvh] rounded-2xl shrink-0"
                />
              ))}
            </div>

            {/* EXACT CENTRE TILE IN MIDDLE ROW: Zooms seamlessly once middle row reaches bottom */}
            <div
              className="relative w-full h-[35dvh] shrink-0 z-30 will-change-transform"
              style={{
                transform:
                  phase === 'dock'
                    ? 'scale3d(3.65, 3.65, 1)'
                    : phase === 'zoom'
                      ? 'scale3d(3.5, 3.5, 1)'
                      : 'scale3d(1, 1, 1)',
                borderRadius: isZoomOrDock ? '0px' : '16px',
                transition:
                  'transform 920ms cubic-bezier(0.16, 1, 0.3, 1), border-radius 500ms ease',
              }}
            >
              <PhotoTile
                src={centerHeroPhoto.src}
                alt={centerHeroPhoto.alt}
                area={centerHeroPhoto.area}
                fallbackColor={centerHeroPhoto.fallbackColor}
                accentColor={centerHeroPhoto.accentColor}
                className="w-full h-full rounded-[inherit]"
              />
              {/* Measured Contrast Scrim fading in during zoom */}
              <div
                className="absolute inset-0 rounded-[inherit] bg-gradient-to-t from-[#1D3557]/85 via-[#1D3557]/45 to-[#1D3557]/60"
                style={{
                  opacity: isZoomOrDock ? 1 : 0,
                  transition: 'opacity 600ms ease 120ms',
                }}
              />
            </div>

            {/* Bottom tile */}
            <div
              className="w-full"
              style={{
                opacity: isZoomOrDock ? 0 : 1,
                transition: 'opacity 320ms ease',
              }}
            >
              <PhotoTile
                src={middleBottomTile.src}
                alt={middleBottomTile.alt}
                area={middleBottomTile.area}
                fallbackColor={middleBottomTile.fallbackColor}
                accentColor={middleBottomTile.accentColor}
                className="w-full h-[34dvh] rounded-2xl shrink-0"
              />
            </div>
          </div>
        </div>

        {/* Right Column (scrolls upward smoothly, fades out on zoom) */}
        <div
          className="h-full overflow-hidden flex items-start will-change-transform"
          style={{
            opacity: isZoomOrDock ? 0 : 1,
            transition: 'opacity 480ms ease',
          }}
        >
          <div
            className="w-full flex flex-col gap-3 sm:gap-5 will-change-transform"
            style={{
              transform: started
                ? 'translate3d(0, -34dvh, 0)'
                : 'translate3d(0, 4dvh, 0)',
              transition: 'transform 1400ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {rightCol.map((item, idx) => (
              <PhotoTile
                key={`right-${idx}`}
                src={item.src}
                alt={item.alt}
                area={item.area}
                fallbackColor={item.fallbackColor}
                accentColor={item.accentColor}
                className="w-full h-[32dvh] rounded-2xl shrink-0"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Text "For a better tomorrow" fading in over the zoomed centre image, then moving up */}
      <div
        className="absolute inset-0 z-40 flex items-center justify-center px-6 text-center pointer-events-none will-change-transform"
        style={{
          opacity: isZoomOrDock ? 1 : 0,
          transform:
            phase === 'dock'
              ? 'translate3d(0, -33dvh, 0) scale(0.86)'
              : phase === 'zoom'
                ? 'translate3d(0, 0, 0) scale(1)'
                : 'translate3d(0, 14px, 0) scale(0.95)',
          transition:
            'opacity 620ms ease 180ms, transform 720ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div className="max-w-2xl">
          <p className="text-xs sm:text-sm font-medium tracking-wide text-[#A8DADC] mb-2">
            EcoQuestra · Chennai
          </p>
          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#F1FAEE] text-balance drop-shadow-md">
            For a better tomorrow
          </h2>
        </div>
      </div>
    </div>
  );
};
