import arrowDownIcon from '../assets/records/arrow-down.svg';

type FilterDropdownVariant = 'outlined' | 'raised';

interface FilterDropdownProps {
  label: string;
  onOpen: () => void;
  /** outlined: Historical Records "All years". raised: Track Status "All Statuses". */
  variant?: FilterDropdownVariant;
}

const VARIANTS: Record<FilterDropdownVariant, string> = {
  outlined:
    'h-13 w-records-filter rounded-pill border border-outline bg-card pr-2.75 pl-4.75 text-xl font-semibold text-filter-ink shadow-chip hover:bg-white',
  raised: 'h-11.75 w-41 rounded-search bg-card pr-3 pl-3.75 text-search font-bold text-ink-soft shadow-raised hover:bg-white',
};

/** Dropdown trigger with a chevron. The menu itself is not built yet. */
export function FilterDropdown({ label, onOpen, variant = 'outlined' }: FilterDropdownProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="listbox"
      className={`flex shrink-0 cursor-pointer items-center justify-between ${VARIANTS[variant]}`}
    >
      {label}
      <img src={arrowDownIcon} alt="" className={variant === 'raised' ? 'size-6' : 'size-4.75'} />
    </button>
  );
}
