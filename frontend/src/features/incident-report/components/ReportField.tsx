import type { ReactNode } from 'react';

interface ReportFieldProps {
  label: string;
  /** id of the control, so the label points at it. */
  htmlFor?: string;
  required?: boolean;
  /** Small grey note after the label, e.g. "(Optional)". */
  note?: string;
  className?: string;
  children: ReactNode;
}

/** Label (17px bold, red * when required) above a form control (Figma: Incident Report - 01 to 03.2). */
export function ReportField({ label, htmlFor, required = false, note, className = '', children }: ReportFieldProps) {
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <label htmlFor={htmlFor} className="flex items-baseline gap-1.5 font-heading text-incident leading-normal font-bold text-navy">
        {label}
        {required && <span className="text-exit">*</span>}
        {note && <span className="text-sm font-normal text-placeholder">{note}</span>}
      </label>
      {children}
    </div>
  );
}

/** Shared look of the white 57px inputs and dropdown triggers. */
export const REPORT_CONTROL =
  'h-14.25 w-full rounded-request border border-field-border bg-white px-5 text-incident text-black outline-none placeholder:text-placeholder focus-visible:border-primary';
