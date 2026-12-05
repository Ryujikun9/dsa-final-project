import type { ReactNode } from 'react';

interface ChoiceGroupProps {
  label: string;
  /** Element at the right end of the label row, such as the SLA chip. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** Labelled group of options with an optional element at the end of the label row. */
export function ChoiceGroup({ label, aside, className = '', children }: ChoiceGroupProps) {
  return (
    <div className={className}>
      <div className="flex items-center gap-4">
        <span className="text-lg font-bold text-navy">{label} *</span>
        {aside && <span className="ml-auto">{aside}</span>}
      </div>
      {children}
    </div>
  );
}
