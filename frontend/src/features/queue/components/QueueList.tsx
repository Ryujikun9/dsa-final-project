import { QUEUE_ENTRIES } from '../../../data/queue';
import { QueueRow } from './QueueRow';

/** "Reference No. / Prioritization" card with a scrolling list of queue rows. */
export function QueueList() {
  return (
    <section
      aria-label="Relief goods queue"
      className="flex h-queue-list-h w-full flex-col overflow-hidden rounded-queue bg-white shadow-queue"
    >
      <div className="mx-6.75 flex border-b-2 border-black/60 pt-10 pr-0.75 pb-4.25 pl-7 text-2xl font-bold text-black">
        <span>Reference No.</span>
        <span className="ml-auto">Prioritization</span>
      </div>
      <ul className="flex min-h-0 flex-1 flex-col gap-4.25 overflow-y-auto pt-4.25 pr-5.25 pb-8 pl-6">
        {QUEUE_ENTRIES.map((entry, index) => (
          // The sample rows are identical, so the index is the only stable key.
          <QueueRow key={index} entry={entry} tinted={index % 2 === 1} />
        ))}
      </ul>
    </section>
  );
}
