import React from 'react';
import { AlertTriangle, CheckCircle2, Info, RotateCcw, X } from 'lucide-react';
import { ToastMessage } from '../../services/types';

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastStack: React.FC<ToastStackProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-16 right-3 sm:right-5 z-[1100] flex flex-col gap-2 w-[calc(100vw-24px)] max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#2A9D8F] dark:text-[#84A98C] shrink-0" />
          ) : toast.tone === 'danger' ? (
            <AlertTriangle className="w-4 h-4 text-[#E63946] shrink-0" />
          ) : toast.tone === 'warning' ? (
            <AlertTriangle className="w-4 h-4 text-[#E29578] shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-[#006D77] dark:text-[#84A98C] shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-2.5 p-3 rounded-2xl shadow-lg border backdrop-blur-md
              bg-[#F1FAEE]/95 border-[#A8DADC] text-[#1D3557]
              dark:bg-[#354F52]/95 dark:border-[#52796F] dark:text-[#CAD2C5]
              transition-all duration-200"
          >
            <div className="mt-0.5">{icon}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#457B9D] dark:text-[#84A98C] mt-0.5 leading-snug">
                  {toast.description}
                </p>
              )}
              {toast.undoAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.undoAction?.();
                    onDismiss(toast.id);
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-semibold
                    bg-[#006D77] text-white hover:bg-[#005760]
                    dark:bg-[#52796F] dark:text-[#F1FAEE] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{toast.undoLabel ?? 'Undo'}</span>
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl text-[#457B9D] hover:bg-[#A8DADC]/30 dark:text-[#84A98C] dark:hover:bg-[#52796F]/40 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
