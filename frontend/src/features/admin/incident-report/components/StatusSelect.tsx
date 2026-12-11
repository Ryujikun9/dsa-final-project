import { useCallback, useRef, useState } from 'react';
import chevronIcon from '../../../../assets/admin/incident-report/chevron-down.svg';
import { REVIEW_STATUSES, type ReviewStatus } from '../../../../data/admin/incidentReports';
import { useCloseOnOutside } from '../useCloseOnOutside';
import { StatusMenu } from './StatusMenu';

interface StatusSelectProps {
  value: ReviewStatus;
  onChange: (status: ReviewStatus) => void;
}

/** "Admin decision / status" dropdown in the report panel footer. The choice is local state only. */
export function StatusSelect({ value, onChange }: StatusSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = REVIEW_STATUSES.find((status) => status.value === value) ?? REVIEW_STATUSES[0];

  useCloseOnOutside(rootRef, open, useCallback(() => setOpen(false), []));

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className="flex h-14 w-full cursor-pointer items-center rounded-search border border-decision-border bg-decision pr-6 pl-6 text-card-title leading-normal font-semibold text-black shadow-raised"
      >
        <span className={`size-4 shrink-0 rounded-full ${current.dot}`} />
        <span className="ml-3">{current.label}</span>
        <img src={chevronIcon} alt="" className={`ml-auto h-4 w-6 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <StatusMenu
          value={value}
          onSelect={(status) => {
            onChange(status);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}
