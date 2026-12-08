import type { InputHTMLAttributes } from 'react';
import { RequiredMark } from './RequiredMark';

interface RequestFieldProps {
  label: string;
  placeholder: string;
  required?: boolean;
  /** The taller multi-line box (Request Relief Goods, Reason for Relief Request). */
  multiline?: boolean;
  className?: string;
  /** Controlled value. Leave out (with onChange) for the old static, uncontrolled box. */
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  /** Message shown in red under the box; also marks the box invalid. */
  error?: string;
  inputMode?: InputHTMLAttributes<HTMLInputElement>['inputMode'];
  maxLength?: number;
  autoComplete?: string;
  /** Used for the error message's id. */
  name?: string;
}

/** Label and box in the Request popup (Figma Components 352:239), with an optional error line. */
export function RequestField({
  label,
  placeholder,
  required,
  multiline = false,
  className = '',
  value,
  onChange,
  onBlur,
  error,
  inputMode,
  maxLength,
  autoComplete,
  name,
}: RequestFieldProps) {
  const border = error ? 'border-priority-high-border focus:border-priority-high-border' : 'border-request-border focus:border-primary';
  const box = `mt-2.5 w-full rounded-search border bg-white px-5 text-lg text-black outline-none placeholder:text-request-placeholder focus:border-3 focus:px-4.5 ${border}`;
  const errorId = name ? `${name}-error` : undefined;
  const controlled = onChange
    ? { value: value ?? '', onChange: (event: { target: { value: string } }) => onChange(event.target.value) }
    : {};

  return (
    <label className={`flex flex-col ${className}`}>
      <span className="ml-2.5 text-lg leading-5 text-black">
        {label}
        {required && <RequiredMark />}
      </span>
      {multiline ? (
        <textarea
          placeholder={placeholder}
          {...controlled}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`${box} h-24 resize-none pt-3.75 focus:pt-3.25`}
        />
      ) : (
        <input
          type="text"
          name={name}
          placeholder={placeholder}
          {...controlled}
          onBlur={onBlur}
          inputMode={inputMode}
          maxLength={maxLength}
          autoComplete={autoComplete}
          aria-required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`${box} h-15`}
        />
      )}
      {error && (
        <span id={errorId} role="alert" className="mt-1.5 ml-2.5 text-sm leading-tight text-priority-high-border">
          {error}
        </span>
      )}
    </label>
  );
}
