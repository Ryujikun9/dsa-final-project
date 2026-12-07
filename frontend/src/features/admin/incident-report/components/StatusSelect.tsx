import { useEffect, useRef, useState } from 'react';
import chevronIcon from '../../../../assets/admin/incident-report/chevron-down.svg';
import { REVIEW_STATUSES, type ReviewStatus } from '../../../../data/admin/incidentReports';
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

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className="flex h-17 w-full cursor-pointer items-center rounded-search border border-decision-border bg-decision pr-6 pl-6 text-2xl leading-normal font-semibold text-black shadow-raised"
      >
        <span className={`size-5 shrink-0 rounded-full ${current.dot}`} />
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
