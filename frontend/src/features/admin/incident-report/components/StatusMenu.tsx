import { REVIEW_STATUSES, type ReviewStatus } from '../../../../data/admin/incidentReports';

interface StatusMenuProps {
  value: ReviewStatus;
  onSelect: (status: ReviewStatus) => void;
}

/** The status dropdown's options, each with its coloured dot (Figma 1532:12110). */
export function StatusMenu({ value, onSelect }: StatusMenuProps) {
  return (
    <ul
      role="listbox"
      aria-label="Admin decision / status"
      className="absolute bottom-full left-0 z-10 mb-2 flex h-59 w-75.25 flex-col gap-2.75 rounded-search bg-white pt-5.75 pl-7 shadow-raised"
    >
      {REVIEW_STATUSES.map((status) => (
        <li key={status.value} role="option" aria-selected={status.value === value}>
          <button
            type="button"
            onClick={() => onSelect(status.value)}
            className="flex cursor-pointer items-center gap-3 text-2xl leading-tight font-semibold text-black hover:opacity-70"
          >
            <span className={`size-6.25 shrink-0 rounded-full ${status.dot}`} />
            {status.label}
          </button>
        </li>
      ))}
    </ul>
  );
}
