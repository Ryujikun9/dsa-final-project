import type { QueueStatus } from '../../../../types/dashboard';

/** "NOW SERVING" card (Figma 1110:5032). Same data as desktop. */
export function MobileNowServingCard({ status }: { status: QueueStatus }) {
  return (
    <section aria-label="Now serving" className="relative h-mobile-queue-serving rounded-mobile-queue bg-white font-display shadow-mobile-serving">
      <span aria-hidden className="absolute top-7 left-4.75 size-1.5 rounded-full bg-mobile-live" />
      <h2 className="absolute top-5.5 left-8 text-mobile-body leading-[normal] font-bold text-black">NOW SERVING</h2>
      <p className="absolute top-11 left-4.5 text-mobile-now leading-[normal] text-black">{status.nowServing}</p>
      <span className="absolute top-11.75 right-6.25 flex h-7.25 w-22.25 items-center justify-center rounded-[11px] bg-navy text-mobile-small text-white">
        {status.priority}
      </span>
      <span className="absolute top-31.5 left-6.25 text-mobile-sponsor-name leading-[normal] text-navy">{status.line}</span>
      <span className="absolute right-2.25 bottom-4.75 flex flex-col items-end leading-[normal]">
        <span className="text-mobile-body text-mobile-up-next">Up next</span>
        <span className="text-mobile-sponsor-name text-mobile-up-next-ink">{status.upNext}</span>
      </span>
    </section>
  );
}
