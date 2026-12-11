import { useCallback, useRef, useState } from 'react';
import chevronIcon from '../../../../assets/admin/incident-report/chevron-down.svg';
import type { ReportFilterOption } from '../../../../data/admin/incidentReports';
import { useCloseOnOutside } from '../useCloseOnOutside';

interface FilterSelectProps<T extends string> {
  /** Names the dropdown for screen readers, such as "Status". */
  label: string;
  options: readonly ReportFilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Line the menu up with the button's right edge (the last dropdown, so its wide menu stays on screen). */
  alignEnd?: boolean;
}

/** One filter dropdown in the admin Incident Report filter bar (Figma 1503:9189, menus 1874:10848 etc.). */
export function FilterSelect<T extends string>({ label, options, value, onChange, alignEnd = false }: FilterSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = options.find((option) => option.value === value) ?? options[0];
  useCloseOnOutside(rootRef, open, useCallback(() => setOpen(false), []));

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${current.label}`}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className="flex h-12.25 w-56.25 cursor-pointer items-center justify-between rounded-search border border-filter-border bg-card pr-4.5 pl-4.75 text-input leading-normal font-medium text-ink-soft hover:bg-white"
      >
        <span className="truncate">{current.label}</span>
        <img src={chevronIcon} alt="" className={`h-3 w-4.5 shrink-0 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className={`absolute top-full z-10 mt-2 ${alignEnd ? 'right-0' : 'left-0'} flex min-w-full flex-col gap-1 rounded-search bg-white py-3 whitespace-nowrap shadow-raised`}
        >
          {options.map((option) => (
            <li key={option.value} role="option" aria-selected={option.value === value}>
              <button
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`w-full cursor-pointer px-5.75 py-1 text-left text-card-title leading-normal font-semibold text-black hover:bg-decision ${option.value === value ? 'bg-decision' : ''}`}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
