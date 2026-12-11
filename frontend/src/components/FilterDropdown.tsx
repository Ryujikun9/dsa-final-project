import { useEffect, useRef, useState } from 'react';
import arrowDownIcon from '../assets/records/arrow-down.svg';

type FilterDropdownVariant = 'outlined' | 'raised';

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterDropdownProps {
  label: string;
  onOpen?: () => void;
  options?: readonly FilterOption[];
  value?: string;
  onSelect?: (value: string) => void;
  /** outlined: Historical Records "All years". raised: Track Status "All Statuses". */
  variant?: FilterDropdownVariant;
}

const VARIANTS: Record<FilterDropdownVariant, string> = {
  outlined:
    'h-13 w-records-filter rounded-pill border border-outline bg-card pr-2.75 pl-4.75 text-xl font-semibold text-filter-ink shadow-chip hover:bg-white',
  raised:
    'h-13.5 w-49.75 rounded-search border border-ticket-control-border bg-ticket-control pr-3.5 pl-4.5 text-lg text-navy hover:bg-white',
};

/** Dropdown trigger with optional interactive listbox menu. */
export function FilterDropdown({
  label,
  onOpen,
  options,
  value,
  onSelect,
  variant = 'outlined',
}: FilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const currentLabel = options?.find((opt) => opt.value === value)?.label ?? label;

  const handleClick = () => {
    onOpen?.();
    if (options && options.length > 0) {
      setOpen((prev) => !prev);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleClick}
        aria-haspopup="listbox"
        aria-expanded={options ? open : undefined}
        className={`flex shrink-0 cursor-pointer items-center justify-between gap-2 ${VARIANTS[variant]}`}
      >
        <span className="truncate">{currentLabel}</span>
        <img src={arrowDownIcon} alt="" className={variant === 'raised' ? 'size-6' : 'size-4.75'} />
      </button>
      {open && options && options.length > 0 && (
        <ul
          role="listbox"
          className="absolute right-0 z-30 mt-1.5 min-w-48 rounded-card border border-outline bg-white py-1.5 shadow-modal"
        >
          {options.map((opt) => (
            <li key={opt.value}>
              <button
                type="button"
                role="option"
                aria-selected={opt.value === value}
                onClick={() => {
                  onSelect?.(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center px-4 py-2 text-left text-sm font-semibold hover:bg-surface ${
                  opt.value === value ? 'text-primary' : 'text-navy'
                }`}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
