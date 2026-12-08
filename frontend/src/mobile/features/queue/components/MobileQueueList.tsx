import { QUEUE_ENTRIES } from '../../../../data/queue';
import { matchesReference } from '../../../../features/queue/requestForm';
import { isClaimed } from '../../../data/queue';
import { MobileQueueRow } from './MobileQueueRow';

/** "Reference No. / Prioritization" card with its own scrolling list (Figma 1114:10138). */
interface MobileQueueListProps {
  /** Reference-number search from the header; empty shows every row. */
  query?: string;
}

export function MobileQueueList({ query = '' }: MobileQueueListProps) {
  const rows = QUEUE_ENTRIES.map((entry, index) => ({ entry, index })).filter(({ entry }) => matchesReference(entry.reference, query));
  return (
    <section
      aria-label="Relief goods queue"
      className="flex h-mobile-queue-list flex-col overflow-hidden rounded-mobile-queue bg-white font-display shadow-mobile-queue"
    >
      <div className="mx-5 flex h-22 shrink-0 items-end justify-between border-b-2 border-black/60 pr-0.5 pb-6 pl-2.25 text-xl leading-[normal] font-bold text-black">
        <span>Reference No.</span>
        <span>Prioritization</span>
      </div>
      <ul className="flex min-h-0 flex-1 flex-col gap-2.25 overflow-y-auto px-4.25 pt-3 pb-5">
        {rows.map(({ entry, index }) => (
          // The sample rows are identical, so the index is the only stable key.
          <MobileQueueRow key={index} entry={entry} tinted={index % 2 === 0} claimed={isClaimed(index)} />
        ))}
        {rows.length === 0 && (
          <li role="status" className="pt-4 text-center text-sm text-black/60">
            No reference number matches “{query.trim()}”.
          </li>
        )}
      </ul>
    </section>
  );
}
