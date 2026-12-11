import type { ReactNode } from 'react';

interface FormFieldProps {
  label: string;
  children: ReactNode;
  /**
   * The child is a single input, select or textarea (default): the label names it, and clicking the label focuses it.
   * Set false for a group of controls such as the quantity stepper, which is named as a group instead.
   */
  control?: boolean;
}

const LABEL = 'type-label';

/** Bold label above a popup input box. */
export function FormField({ label, children, control = true }: FormFieldProps) {
  if (!control) {
    return (
      <div role="group" aria-label={label} className="flex flex-col gap-field-label">
        <span className={LABEL}>{label}</span>
        {children}
      </div>
    );
  }
  return (
    <label className="flex flex-col gap-field-label">
      <span className={LABEL}>{label}</span>
      {children}
    </label>
  );
}
