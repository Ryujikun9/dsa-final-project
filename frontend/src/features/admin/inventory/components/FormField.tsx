import type { ReactNode } from 'react';

interface FormFieldProps {
  label: string;
  children: ReactNode;
}

/** Bold label above a popup input box. */
export function FormField({ label, children }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-base leading-tight font-bold text-legend-ink/80">{label}</span>
      {children}
    </div>
  );
}
