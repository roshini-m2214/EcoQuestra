import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export interface OriginPoint {
  x: number;
  y: number;
}

interface OriginModalProps {
  open: boolean;
  origin: OriginPoint | null;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export const OriginModal: React.FC<OriginModalProps> = ({
  open,
  origin,
  title,
  subtitle,
  onClose,
  children,
  maxWidthClass = 'max-w-2xl',
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 375;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 812;
  const originPercentX = origin ? Math.max(5, Math.min(95, (origin.x / vw) * 100)) : 12;
  const originPercentY = origin ? Math.max(5, Math.min(95, (origin.y / vh) * 100)) : 10;

  return (
    <div
      className="fixed inset-0 z-[1050] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#1D3557]/55 dark:bg-[#162024]/75"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          transformOrigin: `${originPercentX}% ${originPercentY}%`,
        }}
        className={`animate-origin-in w-full ${maxWidthClass} max-h-[90dvh] sm:max-h-[86dvh] flex flex-col
          rounded-t-3xl sm:rounded-3xl shadow-2xl border overflow-hidden
          bg-[#EDF6F9] border-[#A8DADC] text-[#1D3557]
          dark:bg-[#2F3E46] dark:border-[#52796F] dark:text-[#CAD2C5]`}
      >
        {/* Drag affordance on mobile */}
        <div className="sm:hidden w-10 h-1 bg-[#A8DADC] dark:bg-[#52796F] rounded-full mx-auto mt-2.5" />

        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-[#A8DADC]/70 dark:border-[#52796F]/70 bg-[#F1FAEE]/80 dark:bg-[#354F52]/90">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold truncate leading-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#457B9D] dark:text-[#84A98C] truncate mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="min-w-[44px] min-h-[44px] rounded-2xl flex items-center justify-center
              bg-[#EDF6F9] hover:bg-[#FFDDD2] text-[#1D3557] border border-[#A8DADC]
              dark:bg-[#2F3E46] dark:hover:bg-[#52796F] dark:text-[#CAD2C5] dark:border-[#52796F]
              transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
};
