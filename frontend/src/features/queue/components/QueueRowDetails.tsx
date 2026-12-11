import scheduleIcon from '../../../assets/queue/schedule.svg';
import siteIcon from '../../../assets/queue/site.svg';
import type { QueueEntry } from '../../../data/queue';

interface QueueRowDetailsProps {
  entry: QueueEntry;
  /** White box on a tinted row, tinted box on a white row (Figma 352:166 / 1114:9757). */
  tinted: boolean;
}

/** Schedule, site and the boxed queue number shown under an expanded queue row. */
export function QueueRowDetails({ entry, tinted }: QueueRowDetailsProps) {
  return (
    <div
      className={`mr-4.5 ml-5.5 flex min-h-35.5 justify-between gap-6 rounded-tile py-6 pr-7.25 pl-4 text-body text-black ${
        tinted ? 'bg-white' : 'bg-status-dispatched/45'
      }`}
    >
      <dl className="grid grid-cols-[2.5rem_auto_auto_1fr] content-start items-start gap-y-5">
        <img src={scheduleIcon} alt="" className="mt-1.5 ml-1 h-4.5 w-7 max-w-none" />
        <dt className="leading-snug font-bold">Schedule</dt>
        <span aria-hidden className="ml-1.5 leading-snug">
          :
        </span>
        <dd className="ml-1.5 leading-snug">
          {entry.scheduleDate}
          {entry.scheduleTime && (
            <>
              <br />
              {entry.scheduleTime}
            </>
          )}
        </dd>
        <img src={siteIcon} alt="" className="size-7.5 max-w-none" />
        <dt className="leading-snug font-bold">Site</dt>
        <span aria-hidden className="ml-1.5 leading-snug">
          :
        </span>
        <dd className="ml-1.5 leading-snug">{entry.site}</dd>
      </dl>
      <div className="flex shrink-0 flex-col items-center gap-3">
        <span className="text-card-title leading-none font-bold">Queue No.</span>
        <span className="flex h-11 w-39.75 items-center justify-center rounded-field border border-black bg-white type-row-title tabular-nums">
          {entry.queueNumber}
        </span>
      </div>
    </div>
  );
}
