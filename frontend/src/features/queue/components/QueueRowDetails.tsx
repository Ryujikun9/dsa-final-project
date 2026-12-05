import scheduleIcon from '../../../assets/queue/schedule.svg';
import siteIcon from '../../../assets/queue/site.svg';
import type { QueueEntry } from '../../../data/queue';

interface QueueRowDetailsProps {
  entry: QueueEntry;
  /** White box on a tinted row, tinted box on a white row (Figma 895:4947). */
  tinted: boolean;
}

/** Schedule, site and queue number shown under an expanded queue row. */
export function QueueRowDetails({ entry, tinted }: QueueRowDetailsProps) {
  return (
    <div
      className={`mx-4.75 flex justify-between gap-4 rounded-tile py-9 pr-3 pl-3 text-xl text-black ${
        tinted ? 'bg-white' : 'bg-status-dispatched/45'
      }`}
    >
      <dl className="grid grid-cols-[auto_auto_auto_1fr] items-start gap-x-1.5 gap-y-8 whitespace-nowrap">
        <img src={scheduleIcon} alt="" className="mt-1 h-5 w-7.5 max-w-none" />
        <dt className="font-bold">Schedule</dt>
        <span aria-hidden>:</span>
        <dd>
          {entry.scheduleDate}
          <br />
          {entry.scheduleTime}
        </dd>
        <img src={siteIcon} alt="" className="-mt-0.5 size-8.5 max-w-none" />
        <dt className="font-bold">Site</dt>
        <span aria-hidden>:</span>
        <dd>{entry.site}</dd>
      </dl>
      <div className="flex flex-col items-center gap-4">
        <span className="text-2xl font-bold">Queue No.</span>
        <span className="flex h-12 w-38 items-center justify-center rounded-field border border-black bg-white text-lg">
          {entry.queueNumber}
        </span>
      </div>
    </div>
  );
}
