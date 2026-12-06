import { RequiredMark } from './RequiredMark';

interface RequestFieldProps {
  label: string;
  placeholder: string;
  required?: boolean;
  /** The taller multi-line box (Request Relief Goods, Reason for Relief Request). */
  multiline?: boolean;
  className?: string;
}

/**
 * Label and box in the Request popup (Figma Components 352:239).
 * Uncontrolled: it takes focus (3px blue border and caret) and typing, but nothing is
 * stored or validated (static UI).
 */
export function RequestField({ label, placeholder, required, multiline = false, className = '' }: RequestFieldProps) {
  const box =
    'mt-2 w-full rounded-field border border-request-border bg-white px-4 text-sm text-black outline-none placeholder:text-request-placeholder focus:border-3 focus:border-primary focus:px-3.5';

  return (
    <label className={`flex flex-col ${className}`}>
      <span className="ml-2 text-sm leading-4 text-black">
        {label}
        {required && <RequiredMark />}
      </span>
      {multiline ? (
        <textarea placeholder={placeholder} className={`${box} h-19 resize-none pt-3 focus:pt-2.5`} />
      ) : (
        <input type="text" placeholder={placeholder} className={`${box} h-12`} />
      )}
    </label>
  );
}
