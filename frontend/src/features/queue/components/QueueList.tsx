import type { ReactNode } from 'react';
import type { QueueEntry } from '../../../data/queue';
import type { QueueLoadState } from '../useQueue';
import { QueueRow } from './QueueRow';

interface QueueListProps {
  /** Requests in serving order (from useQueue). */
  entries: readonly QueueEntry[];
  state: QueueLoadState;
  onRetry: () => void;
}

/** "Reference No. / Prioritization" card with a scrolling list of queue rows. */
export function QueueList({ entries, state, onRetry }: QueueListProps) {
  return (
    <section
      aria-label="Relief goods queue"
      aria-busy={state === 'loading'}
      className="flex h-queue-list-h w-full flex-col overflow-hidden rounded-queue bg-white shadow-queue"
    >
      <div className="mx-6.75 flex border-b-2 border-black/60 px-cell-x pt-10 pb-cell-y type-section-header text-black">
        <span>Name</span>
        <span className="ml-auto">Prioritization</span>
      </div>

      {state === 'loading' && entries.length === 0 && <ListMessage>Loading the queue…</ListMessage>}

      {state === 'error' && (
        <ListMessage>
          Couldn&apos;t load the queue.{' '}
          <button type="button" onClick={onRetry} className="cursor-pointer font-bold text-primary hover:underline">
            Try again
          </button>
        </ListMessage>
      )}

      {state === 'ready' && entries.length === 0 && (
        <ListMessage>No one is in the queue yet. Tap “Request Relief Goods” to get a number.</ListMessage>
      )}

      {entries.length > 0 && (
        <ul className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pt-5 pr-5.25 pb-8 pl-6">
          {entries.map((entry, index) => (
            <QueueRow key={`${entry.reference}-${index}`} entry={entry} tinted={index % 2 === 0} />
          ))}
        </ul>
      )}
    </section>
  );
}

function ListMessage({ children }: { children: ReactNode }) {
  return <p className="flex flex-1 items-center justify-center px-10 text-center text-body text-request-muted">{children}</p>;
}
