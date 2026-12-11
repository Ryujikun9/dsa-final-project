import raisedSearchIcon from '../assets/hotlines/search.png';
import insetSearchIcon from '../assets/records/search.svg';
import pillSearchIcon from '../assets/admin/inventory/search.svg';

type SearchInputVariant = 'raised' | 'compact' | 'inset' | 'wide' | 'pill' | 'table';

interface SearchInputProps {
  placeholder: string;
  /** Accessible name for the field. */
  label: string;
  /** Leave out for a static box that only shows the placeholder (not clickable yet). */
  onSearch?: (query: string) => void;
/** Pass the current text to control the field (so the page can clear it). Leave out for an uncontrolled field. */
  value?: string;
  /** raised: Hotlines search box. compact: Track Status search. inset: Historical Records search well. wide: Queue search (takes focus, no search yet). pill: admin Inventory navy search bar. table: admin Queue table search. */
  variant?: SearchInputVariant;
}

const VARIANTS: Record<
  SearchInputVariant,
  {
    box: string;
    icon: string;
    iconSrc: string;
    input: string;
    ink?: string;
    muted?: string;
    /** Static box that still takes focus: the icon and placeholder hide and the caret shows (Figma Search 1219:11078). */
    focusState?: boolean;
  }
> = {
  raised: {
    box: 'h-12.5 w-search gap-4 rounded-search bg-card px-4.75 shadow-raised',
    icon: 'size-6.75',
    iconSrc: raisedSearchIcon,
    input: 'text-search placeholder:text-placeholder',
  },
  compact: {
    box: 'h-13.5 w-92.25 gap-3 rounded-search border border-ticket-control-border bg-ticket-control px-4.5',
    icon: 'size-6',
    iconSrc: raisedSearchIcon,
    input: 'text-[17px] placeholder:text-placeholder',
  },
  wide: {
    box: 'h-12.5 w-queue-search gap-2.5 rounded-search bg-card px-6.25 shadow-raised',
    icon: 'size-6',
    iconSrc: raisedSearchIcon,
    input: 'text-xl placeholder:text-search-placeholder',
    muted: 'text-search-placeholder',
    focusState: true,
  },
  inset: {
    box: 'h-13 w-records-search grow gap-2.75 rounded-pill bg-surface px-4.25 shadow-inset-field',
    icon: 'h-6.25 w-6',
    iconSrc: insetSearchIcon,
    input: 'text-xl placeholder:text-black/45',
  },
  table: {
    box: 'h-12.5 w-81.5 gap-4 rounded-search bg-card px-6.75 shadow-raised',
    icon: 'size-6.75',
    iconSrc: raisedSearchIcon,
    input: 'text-search placeholder:text-placeholder',
  },
  pill: {
    box: 'h-15 w-173.25 gap-4.5 rounded-full bg-navy pr-6 pl-6.25',
    icon: 'h-8.5 w-7.5',
    iconSrc: pillSearchIcon,
    input: 'text-base placeholder:text-white/40',
    ink: 'text-white',
    muted: 'text-white/40',
  },
};

/** Rounded search field with a magnifier. */
export function SearchInput({ placeholder, label, onSearch, value, variant = 'raised' }: SearchInputProps) {
  const styles = VARIANTS[variant];

  if (!onSearch && styles.focusState) {
    return (
      <label className={`group flex shrink-0 cursor-text items-center ${styles.box}`}>
        <img src={styles.iconSrc} alt="" className={`shrink-0 group-focus-within:hidden ${styles.icon}`} />
        <input
          type="search"
          aria-label={label}
          placeholder={placeholder}
          className={`min-w-0 flex-1 bg-transparent outline-none focus:placeholder:text-transparent ${styles.ink ?? 'text-ink'} ${styles.input}`}
        />
      </label>
    );
  }

  if (!onSearch) {
    return (
      <div className={`flex shrink-0 items-center ${styles.box}`}>
        <img src={styles.iconSrc} alt="" className={`shrink-0 ${styles.icon}`} />
        <span className={`truncate ${styles.muted ?? 'text-placeholder'} ${styles.input}`}>{placeholder}</span>
      </div>
    );
  }

  return (
    <label className={`flex shrink-0 items-center ${styles.box}`}>
      <img src={styles.iconSrc} alt="" className={`shrink-0 ${styles.icon}`} />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onSearch(event.target.value)}
        className={`min-w-0 flex-1 bg-transparent outline-none ${styles.ink ?? 'text-ink'} ${styles.input}`}
      />
    </label>
  );
}
