import { useId } from 'react';
import { RequiredMark } from '../../../../features/queue/components/RequiredMark';

interface MobileRequestFieldProps {
  label: string;
  placeholder: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  /** Shown under the box in red; also marks the box invalid for screen readers. */
  error?: string;
  inputMode?: 'text' | 'numeric' | 'tel';
}

/** Label and box in the mobile Request sheet, checked like the desktop popup. */
export function MobileRequestField({ label, placeholder, required, value, onChange, error, inputMode }: MobileRequestFieldProps) {
  const errorId = useId();
  return (
    <label className="flex flex-col">
      <span className="ml-3.5 text-xs leading-[13px] text-black">
        {label}
        {required && <RequiredMark />}
      </span>
      <input
        type="text"
        inputMode={inputMode}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`mt-0.5 h-9 w-full rounded-xl border bg-white px-3.5 text-xs text-black outline-none placeholder:text-request-placeholder focus:border-2 focus:border-primary focus:px-3.25 ${
          error ? 'border-danger' : 'border-request-border'
        }`}
      />
      {error && (
        <span id={errorId} className="mt-0.5 ml-3.5 text-mobile-caption text-danger">
          {error}
        </span>
      )}
    </label>
  );
}
