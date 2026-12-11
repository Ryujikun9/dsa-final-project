import { useId, type ReactNode } from 'react';

const BOX =
  'h-control w-full appearance-none rounded-field border-[0.5px] border-black/17 bg-field-fill py-control-y pr-10 pl-control-x type-input font-bold text-legend-ink/80 shadow-raised outline-none placeholder:text-legend-ink/80 focus:border-navy disabled:opacity-60';

function Chevron() {
  return (
    <span aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-caption text-ink">
      ▾
    </span>
  );
}

interface SelectPickerProps {
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
  disabled?: boolean;
}

/** Dropdown box with the design's ▾ (Category, Unit). */
export function SelectPicker({ value, onChange, children, disabled }: SelectPickerProps) {
  return (
    <span className="relative block">
      <select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className={`${BOX} cursor-pointer`}>
        {children}
      </select>
      <Chevron />
    </span>
  );
}

interface ComboPickerProps {
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder: string;
  onBlur?: () => void;
}

/**
 * Dropdown box that also takes typed text (Subcategory, Subtype, Brand, Supplier, Bundle name):
 * the ▾ list suggests values, and anything else can be typed.
 */
export function ComboPicker({ value, onChange, options, placeholder, onBlur }: ComboPickerProps) {
  const listId = useId();
  return (
    <span className="relative block">
      <input
        type="text"
        list={listId}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={BOX}
      />
      <datalist id={listId}>
        {options.map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>
      <Chevron />
    </span>
  );
}
