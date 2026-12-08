import { Link } from 'react-router';
import type { QueueStatus } from '../../../../types/dashboard';
import { ROUTES } from '../../../../routes';

interface MobileQueueCardProps {
  status: QueueStatus;
}

/** "Now Serving" relief queue card after a typhoon (Figma Card/After Typhoon 1736:15209). See more opens Queue. */
export function MobileQueueCard({ status }: MobileQueueCardProps) {
  return (
    <section
      aria-label="Relief goods queue"
      className="flex h-mobile-banner flex-col rounded-card bg-white px-5 pt-4.5 pb-6.5 font-display shadow-card"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-2xl leading-[normal] font-bold text-black">NOW SERVING</h2>
        <span className="rounded-card bg-navy px-3 py-0.75 text-base leading-[normal] text-white">{status.priority}</span>
      </div>
      <p className="mt-2.5 text-xl leading-[normal] text-navy">{status.line}</p>
      <p className="text-mobile-ticket text-black">{status.nowServing}</p>
      <span aria-hidden className="mt-2.5 h-0.5 w-full bg-navy" />
      <p className="mt-2.5 text-label leading-[normal] text-queue-muted">Up next</p>
      <p className="text-2xl leading-[normal] text-queue-muted">{status.upNext}</p>
      <Link
        to={ROUTES.queue}
        className="mt-auto flex items-center justify-center rounded-nav bg-navy py-2.5 text-xl leading-[normal] font-medium text-white hover:brightness-125"
      >
        See more
      </Link>
    </section>
  );
}
