import React, { useEffect, useState } from 'react';

interface NumberOdometerProps {
  value: number;
  className?: string;
  suffix?: string;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export const NumberOdometer: React.FC<NumberOdometerProps> = ({
  value,
  className = '',
  suffix = '',
}) => {
  const [displayed, setDisplayed] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setDisplayed(value);
      return;
    }
    const timer = window.setTimeout(() => {
      setDisplayed(value);
    }, 60);
    return () => window.clearTimeout(timer);
  }, [value, reducedMotion]);

  const chars = String(Math.max(0, Math.round(displayed))).split('');

  if (reducedMotion) {
    return (
      <span className={`font-mono-tabular inline-flex items-baseline ${className}`}>
        {value}
        {suffix}
      </span>
    );
  }

  return (
    <span
      className={`font-mono-tabular inline-flex items-baseline leading-none overflow-hidden ${className}`}
      aria-label={`${value}${suffix}`}
    >
      {chars.map((char, idx) => {
        const digit = Number(char);
        if (Number.isNaN(digit)) {
          return <span key={idx}>{char}</span>;
        }
        return (
          <span
            key={`${idx}-${chars.length}`}
            className="relative inline-block h-[1.15em] w-[0.64em] overflow-hidden align-baseline"
          >
            <span
              className="flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
              style={{
                transform: `translate3d(0, -${digit * 10}%, 0)`,
              }}
            >
              {DIGITS.map((d) => (
                <span key={d} className="h-[1.15em] leading-[1.15em] text-center block">
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
      {suffix && <span className="ml-0.5">{suffix}</span>}
    </span>
  );
};
