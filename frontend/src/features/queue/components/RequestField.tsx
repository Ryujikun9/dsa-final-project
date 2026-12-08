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
    'mt-2.5 w-full rounded-search border border-request-border bg-white px-5 text-lg text-black outline-none placeholder:text-request-placeholder focus:border-3 focus:border-primary focus:px-4.5';

  return (
    <label className={`flex flex-col ${className}`}>
      <span className="ml-2.5 text-lg leading-5 text-black">
        {label}
        {required && <RequiredMark />}
      </span>
      {multiline ? (
        <textarea placeholder={placeholder} className={`${box} h-24 resize-none pt-3.75 focus:pt-3.25`} />
      ) : (
        <input type="text" placeholder={placeholder} className={`${box} h-15`} />
      )}
    </label>
  );
}
