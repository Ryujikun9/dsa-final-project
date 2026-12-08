import { RequiredMark } from '../../../../features/queue/components/RequiredMark';

interface MobileRequestFieldProps {
  label: string;
  placeholder: string;
  required?: boolean;
}

/** Label and box in the mobile Request sheet. Takes focus and typing but stores nothing, like desktop. */
export function MobileRequestField({ label, placeholder, required }: MobileRequestFieldProps) {
  return (
    <label className="flex flex-col">
      <span className="ml-3.5 text-xs leading-[13px] text-black">
        {label}
        {required && <RequiredMark />}
      </span>
      <input
        type="text"
        placeholder={placeholder}
        className="mt-0.5 h-9 w-full rounded-xl border border-request-border bg-white px-3.5 text-xs text-black outline-none placeholder:text-request-placeholder focus:border-2 focus:border-primary focus:px-3.25"
      />
    </label>
  );
}
