import type { QueueStatus } from '../../../types/dashboard';

/** "NOW SERVING" card beside the queue list. */
export function NowServingCard({ status }: { status: QueueStatus }) {
  return (
    <section
      aria-label="Now serving"
      className="flex h-queue-serving-h w-full flex-col rounded-queue bg-white pt-9.75 pr-10 pb-5 pl-11.75 shadow-queue"
    >
      <h2 className="text-2xl font-bold text-black">NOW SERVING</h2>
      <p className="mt-1 text-now-serving leading-tight text-black">{status.nowServing}</p>
      <span className="mt-0.5 flex h-10.75 w-39.25 items-center justify-center rounded-search bg-navy text-2xl text-white">
        {status.priority}
      </span>
      <div className="mt-auto flex items-end justify-between text-3xl">
        <span className="ml-0.75 text-navy">{status.line}</span>
        <span className="flex flex-col items-end gap-1.5 text-queue-muted">
          <span>Up next</span>
          <span>{status.upNext}</span>
        </span>
      </div>
    </section>
  );
}
