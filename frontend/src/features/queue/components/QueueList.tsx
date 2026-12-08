import { QUEUE_ENTRIES } from '../../../data/queue';
import { matchesReference } from '../requestForm';
import { QueueRow } from './QueueRow';

interface QueueListProps {
  /** Reference-number search from the header; empty shows every row. */
  query?: string;
}

/** "Reference No. / Prioritization" card with a scrolling list of queue rows. */
export function QueueList({ query = '' }: QueueListProps) {
  const rows = QUEUE_ENTRIES.map((entry, index) => ({ entry, index })).filter(({ entry }) => matchesReference(entry.reference, query));
  return (
    <section
      aria-label="Relief goods queue"
      className="flex h-queue-list-h w-full flex-col overflow-hidden rounded-queue bg-white shadow-queue"
    >
      <div className="mx-6.75 flex border-b-2 border-black/60 pt-10 pr-0.75 pb-4.25 pl-7 text-2xl font-bold text-black">
        <span>Reference No.</span>
        <span className="ml-auto">Prioritization</span>
      </div>
      <ul className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pt-5 pr-5.25 pb-8 pl-6">
        {rows.map(({ entry, index }) => (
          // The sample rows are identical, so the index is the only stable key.
          <QueueRow key={index} entry={entry} tinted={index % 2 === 0} />
        ))}
        {rows.length === 0 && (
          <li role="status" className="pt-6 text-center text-xl text-black/60">
            No reference number matches “{query.trim()}”.
          </li>
        )}
      </ul>
    </section>
  );
}
