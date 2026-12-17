import React from 'react';
import { SeverityLevel } from '../../services/types';

interface SeverityLabelProps {
  severity: SeverityLevel;
  className?: string;
}

const SEVERITY_CONFIG: Record<
  SeverityLevel,
  { label: string; colorClass: string; dotColor: string }
> = {
  critical: {
    label: 'Critical',
    colorClass: 'text-[#E63946] dark:text-[#FF7582]',
    dotColor: '#E63946',
  },
  moderate: {
    label: 'Moderate',
    colorClass: 'text-[#C85A32] dark:text-[#E29578]',
    dotColor: '#E29578',
  },
  low: {
    label: 'Low',
    colorClass: 'text-[#2A9D8F] dark:text-[#84A98C]',
    dotColor: '#2A9D8F',
  },
};

export const SeverityLabel: React.FC<SeverityLabelProps> = ({
  severity,
  className = '',
}) => {
  const cfg = SEVERITY_CONFIG[severity];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${cfg.colorClass} ${className}`}
    >
      <span
        aria-hidden="true"
        className="w-2 h-2 rounded-xs shrink-0"
        style={{ backgroundColor: cfg.dotColor }}
      />
      <span>{cfg.label}</span>
    </span>
  );
};
