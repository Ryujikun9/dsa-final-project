import type { QueueStatus } from '../../../types/dashboard';
import { priorityPillClass } from '../priorityStyle';

interface NowServingCardProps {
  /** #1 and #2 of the live queue (toQueueStatus), or null when nobody is waiting. */
  status: QueueStatus | null;
  /** True until the queue has loaded once, so the empty message doesn't flash. */
  loading?: boolean;
}

/** "NOW SERVING" card beside the queue list. Follows the live queue: #1 is served, #2 is up next. */
export function NowServingCard({ status, loading = false }: NowServingCardProps) {
  return (
    <section
      aria-label="Now serving"
      aria-live="polite"
      aria-busy={loading}
      className="flex h-queue-serving-h w-full flex-col rounded-queue bg-white pt-9.75 pr-10 pb-5 pl-11.75 shadow-queue"
    >
      <h2 className="type-section-header text-black">NOW SERVING</h2>
      {status ? (
        <>
          <p className="mt-1 line-clamp-2 text-now-serving leading-tight break-words text-black">{status.nowServing}</p>
          <span
            className={`mt-0.5 flex h-10.75 w-39.25 items-center justify-center rounded-search type-caption font-medium ${priorityPillClass(status.priority)}`}
          >
            {status.priority}
          </span>
        </>
      ) : (
        <p className="mt-1 text-now-serving leading-tight text-queue-muted">—</p>
      )}
      <div className="mt-auto flex items-end justify-between text-kpi-value">
        <span className="ml-0.75 text-navy">
          {status ? status.line : loading ? 'Loading…' : 'No one in line yet'}
        </span>
        <span className="flex flex-col items-end gap-1.5 text-queue-muted">
          <span>Up next</span>
          <span className="max-w-[18ch] truncate" title={status?.upNext}>
            {status ? status.upNext : '—'}
          </span>
        </span>
      </div>
    </section>
  );
}
