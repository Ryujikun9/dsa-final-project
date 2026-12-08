import { useId } from 'react';
import { RequiredMark } from './RequiredMark';

interface RequestFieldProps {
  label: string;
  placeholder: string;
  required?: boolean;
  /** The taller multi-line box (Request Relief Goods, Reason for Relief Request). */
  multiline?: boolean;
  className?: string;
  value?: string;
  onChange?: (value: string) => void;
  /** Shown under the box in red; also marks the box invalid for screen readers. */
  error?: string;
  /** e.g. "numeric" for Age, "tel" for Contact Number: picks the right on-screen keyboard. */
  inputMode?: 'text' | 'numeric' | 'tel';
}

/**
 * Label and box in the Request popup (Figma Components 352:239).
 * Takes focus with a 3px blue border; controlled when value/onChange are given.
 */
export function RequestField({
  label,
  placeholder,
  required,
  multiline = false,
  className = '',
  value,
  onChange,
  error,
  inputMode,
}: RequestFieldProps) {
  const errorId = useId();
  const box = `mt-2.5 w-full rounded-search border bg-white px-5 text-lg text-black outline-none placeholder:text-request-placeholder focus:border-3 focus:border-primary focus:px-4.5 ${
    error ? 'border-danger' : 'border-request-border'
  }`;
  const common = {
    placeholder,
    value,
    onChange: onChange ? (event: { target: { value: string } }) => onChange(event.target.value) : undefined,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
  };

  return (
    <label className={`flex flex-col ${className}`}>
      <span className="ml-2.5 text-lg leading-5 text-black">
        {label}
        {required && <RequiredMark />}
      </span>
      {multiline ? (
        <textarea {...common} className={`${box} h-24 resize-none pt-3.75 focus:pt-3.25`} />
      ) : (
        <input type="text" inputMode={inputMode} {...common} className={`${box} h-15`} />
      )}
      {error && (
        <span id={errorId} className="mt-1.5 ml-2.5 text-sm text-danger">
          {error}
        </span>
      )}
    </label>
  );
}
