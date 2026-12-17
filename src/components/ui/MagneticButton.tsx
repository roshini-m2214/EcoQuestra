import React, { useEffect, useRef, useState } from 'react';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  strength?: number;
  textStrength?: number;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  strength = 0.36,
  textStrength = 0.22,
  className = '',
  onClick,
  ...rest
}) => {
  const btnRef = useRef<HTMLButtonElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;
    let isNear = false;

    const resetTransform = () => {
      const el = btnRef.current;
      const inner = innerRef.current;
      if (!el || !inner) return;
      el.style.transition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)';
      inner.style.transition = 'transform 440ms cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = 'translate3d(0px, 0px, 0)';
      inner.style.transform = 'translate3d(0px, 0px, 0)';
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const el = btnRef.current;
      const inner = innerRef.current;
      if (!el || !inner) return;

      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);
        const radius = Math.max(rect.width, 140) * 1.15;

        if (dist < radius) {
          isNear = true;
          const pull = 1 - dist / radius;
          const ox = dx * strength * (0.55 + pull * 0.65);
          const oy = dy * strength * (0.55 + pull * 0.65);
          const ix = dx * textStrength * (0.65 + pull * 0.7);
          const iy = dy * textStrength * (0.65 + pull * 0.7);
          el.style.transition = 'transform 110ms cubic-bezier(0.16, 1, 0.3, 1)';
          inner.style.transition = 'transform 95ms cubic-bezier(0.16, 1, 0.3, 1)';
          el.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0)`;
          inner.style.transform = `translate3d(${ix.toFixed(1)}px, ${iy.toFixed(1)}px, 0)`;
        } else if (isNear) {
          isNear = false;
          resetTransform();
        }
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [reducedMotion, strength, textStrength]);

  return (
    <button
      ref={btnRef}
      onClick={onClick}
      onPointerLeave={() => {
        if (btnRef.current && innerRef.current) {
          btnRef.current.style.transition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)';
          innerRef.current.style.transition = 'transform 440ms cubic-bezier(0.22, 1, 0.36, 1)';
          btnRef.current.style.transform = 'translate3d(0px, 0px, 0)';
          innerRef.current.style.transform = 'translate3d(0px, 0px, 0)';
        }
      }}
      className={`relative inline-flex items-center justify-center min-h-[52px] cursor-pointer will-change-transform select-none ${className}`}
      {...rest}
    >
      <span
        ref={innerRef}
        className="inline-flex items-center gap-2.5 will-change-transform pointer-events-none"
      >
        {children}
      </span>
    </button>
  );
};
