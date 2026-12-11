import { useState } from 'react';
import type { QueueEntry } from '../../../data/queue';
import { priorityPillClass } from '../priorityStyle';
import { QueueRowDetails } from './QueueRowDetails';

interface QueueRowProps {
  entry: QueueEntry;
  /** Every other row is tinted blue, as in Figma. */
  tinted: boolean;
}

/** One household's name and its prioritization pill. Click expands the schedule details (Figma 895:4947). */
export function QueueRow({ entry, tinted }: QueueRowProps) {
  const [open, setOpen] = useState(false);

  return (
    <li className={`shrink-0 rounded-panel shadow-row ${tinted ? 'bg-status-dispatched/45' : 'bg-white'} ${open ? 'pb-5' : ''}`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex h-14.5 w-full cursor-pointer items-center justify-between pr-3.5 pl-7"
      >
        <span className="min-w-0 truncate pr-4 text-left type-row-title text-black" title={entry.name ?? entry.reference}>
          {entry.name ?? entry.reference}
        </span>
        <span
          className={`flex h-10.75 w-39.25 shrink-0 items-center justify-center rounded-search type-caption font-medium ${priorityPillClass(entry.prioritization)}`}
        >
          {entry.prioritization}
        </span>
      </button>
      {open && (
        <div className="mt-2">
          <QueueRowDetails entry={entry} tinted={tinted} />
        </div>
      )}
    </li>
  );
}
