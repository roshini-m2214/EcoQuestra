import React, { useEffect, useState } from 'react';

declare global {
  interface Window {
    __ECOQUESTRA_INLINE_IMAGES__?: Record<string, string>;
  }
}

export function resolveChennaiAsset(src?: string): string | undefined {
  if (!src) return src;
  const inlineMap =
    typeof window !== 'undefined' ? window.__ECOQUESTRA_INLINE_IMAGES__ : undefined;
  if (inlineMap && inlineMap[src]) {
    return inlineMap[src];
  }
  return src;
}

interface PhotoTileProps {
  src?: string;
  alt: string;
  area?: string;
  fallbackColor?: string;
  accentColor?: string;
  className?: string;
  imgClassName?: string;
  showAreaCaption?: boolean;
}

export const PhotoTile: React.FC<PhotoTileProps> = ({
  src,
  alt,
  area = 'Chennai',
  fallbackColor = '#006D77',
  accentColor = '#F1FAEE',
  className = '',
  imgClassName = 'w-full h-full object-cover',
  showAreaCaption = false,
}) => {
  const resolvedSrc = resolveChennaiAsset(src);
  const [failed, setFailed] = useState(!resolvedSrc);

  useEffect(() => {
    setFailed(!resolvedSrc);
  }, [resolvedSrc]);

  if (failed || !resolvedSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative overflow-hidden flex flex-col justify-between p-3 select-none ${className}`}
        style={{ backgroundColor: fallbackColor, color: accentColor }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 120 80"
          className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
          preserveAspectRatio="none"
        >
          <circle cx="96" cy="18" r="24" fill="currentColor" />
          <path d="M0 64 Q 35 44, 70 60 T 120 54 L 120 80 L 0 80 Z" fill="currentColor" />
        </svg>
        <span className="relative z-10 text-[11px] font-medium tracking-wide opacity-85">
          Chennai
        </span>
        <span className="relative z-10 font-display text-sm font-semibold leading-tight truncate">
          {area}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ backgroundColor: fallbackColor }}
    >
      <img
        src={resolvedSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        decoding="async"
        onError={() => setFailed(true)}
        className={imgClassName}
      />
      {showAreaCaption && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1D3557]/85 via-[#1D3557]/35 to-transparent px-2.5 py-1.5">
          <span className="text-[11px] font-medium text-[#F1FAEE] truncate block">
            {area}
          </span>
        </div>
      )}
    </div>
  );
};
