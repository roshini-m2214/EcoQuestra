import React, { useState } from 'react';
import { Moon, Sun } from 'lucide-react';

interface SquashThemeToggleProps {
  theme: 'light' | 'dark';
  onToggle: (origin: { x: number; y: number }) => void;
  className?: string;
}

export const SquashThemeToggle: React.FC<SquashThemeToggleProps> = ({
  theme,
  onToggle,
  className = '',
}) => {
  const [squashing, setSquashing] = useState(false);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((rect.left + rect.width / 2) / window.innerWidth) * 100;
    const y = ((rect.top + rect.height / 2) / window.innerHeight) * 100;

    setSquashing(true);
    window.setTimeout(() => setSquashing(false), 380);
    onToggle({ x, y });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={theme === 'light' ? 'Switch to night mode' : 'Switch to light mode'}
      title={theme === 'light' ? 'Night mode' : 'Light mode'}
      className={`min-w-[44px] min-h-[44px] px-3 py-2 rounded-2xl flex items-center justify-center gap-2 shadow-md border transition-colors cursor-pointer whitespace-nowrap shrink-0
        bg-[#F1FAEE]/95 hover:bg-white text-[#1D3557] border-[#A8DADC]
        dark:bg-[#354F52]/95 dark:hover:bg-[#3B5659] dark:text-[#CAD2C5] dark:border-[#52796F]
        ${squashing ? 'animate-squash' : ''} ${className}`}
    >
      {theme === 'light' ? (
        <Moon className="w-5 h-5 text-[#006D77]" />
      ) : (
        <Sun className="w-5 h-5 text-[#E29578]" />
      )}
      <span className="hidden sm:inline text-xs font-semibold">
        {theme === 'light' ? 'Night' : 'Day'}
      </span>
    </button>
  );
};
