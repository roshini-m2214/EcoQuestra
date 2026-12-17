import { useCallback, useEffect, useRef, useState } from 'react';

export function useTilt3D(maxDeg = 6) {
  const targetRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => {
      cancelAnimationFrame(rafRef.current);
      mq.removeEventListener('change', onChange);
    };
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || e.pointerType === 'touch') return;
      const el = targetRef.current;
      if (!el) return;
      const clientX = e.clientX;
      const clientY = e.clientY;

      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const px = (clientX - rect.left) / rect.width - 0.5;
        const py = (clientY - rect.top) / rect.height - 0.5;
        const rx = (-py * maxDeg * 2).toFixed(2);
        const ry = (px * maxDeg * 2).toFixed(2);
        el.style.transition = 'transform 120ms cubic-bezier(0.16, 1, 0.3, 1)';
        el.style.transform = `perspective(950px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
      });
    },
    [maxDeg, reducedMotion]
  );

  const onPointerLeave = useCallback(() => {
    const el = targetRef.current;
    if (!el) return;
    cancelAnimationFrame(rafRef.current);
    el.style.transition = 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = 'perspective(950px) rotateX(0deg) rotateY(0deg) translateZ(0)';
  }, []);

  return { ref: targetRef, onPointerMove, onPointerLeave };
}
