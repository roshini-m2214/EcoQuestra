import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { PhotoTile } from '../ui/PhotoTile';

interface BeforeAfterSliderProps {
  beforeSrc?: string;
  afterSrc?: string;
  beforeFallbackColor?: string;
  afterFallbackColor?: string;
  area: string;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeSrc,
  afterSrc,
  beforeFallbackColor = '#E63946',
  afterFallbackColor = '#2A9D8F',
  area,
}) => {
  const [percent, setPercent] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPercent(Math.max(4, Math.min(96, next)));
  };

  return (
    <div className="space-y-2">
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1 || e.pointerType === 'touch') {
            updateFromClientX(e.clientX);
          }
        }}
        className="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden select-none touch-none border border-[#A8DADC] dark:border-[#52796F] cursor-ew-resize"
      >
        {/* After Layer (Full Background) */}
        <div className="absolute inset-0">
          <PhotoTile
            src={afterSrc}
            alt={`Cleaned site in ${area}`}
            area={`${area} · After`}
            fallbackColor={afterFallbackColor}
            className="w-full h-full"
          />
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#2A9D8F] text-white shadow">
            After Cleanup
          </span>
        </div>

        {/* Before Layer (Clipped) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
        >
          <PhotoTile
            src={beforeSrc}
            alt={`Reported pollution in ${area}`}
            area={`${area} · Before`}
            fallbackColor={beforeFallbackColor}
            className="w-full h-full"
          />
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#E63946] text-white shadow">
            Before
          </span>
        </div>

        {/* Divider Handle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.45)] pointer-events-none"
          style={{ left: `${percent}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white text-[#1D3557] shadow-lg border-2 border-[#006D77] flex items-center justify-center">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Accessible range input fallback for keyboard/screen-reader precision */}
      <div className="flex items-center justify-between gap-3 text-xs text-[#457B9D] dark:text-[#84A98C]">
        <span>Drag slider to compare Before / After</span>
        <input
          type="range"
          min={4}
          max={96}
          value={Math.round(percent)}
          aria-label="Before and after comparison slider"
          onChange={(e) => setPercent(Number(e.target.value))}
          className="w-28 accent-[#006D77] dark:accent-[#84A98C] cursor-pointer"
        />
      </div>
    </div>
  );
};
