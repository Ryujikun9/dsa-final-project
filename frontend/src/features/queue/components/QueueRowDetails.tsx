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
      className={`mr-4.5 ml-5.5 flex h-35.5 justify-between rounded-tile pt-7 pr-7.25 pl-3.5 text-base text-black ${
        tinted ? 'bg-white' : 'bg-status-dispatched/45'
      }`}
    >
      <dl className="grid grid-cols-[2.25rem_auto_auto_1fr] content-start items-start gap-y-6 whitespace-nowrap">
        <img src={scheduleIcon} alt="" className="mt-px ml-1.25 h-3.5 w-5.5 max-w-none" />
        <dt className="leading-none font-bold">Schedule</dt>
        <span aria-hidden className="ml-1 leading-none">
          :
        </span>
        <dd className="ml-1 leading-none">
          {entry.scheduleDate}
          <br />
          {entry.scheduleTime}
        </dd>
        <img src={siteIcon} alt="" className="-mt-1 size-6.25 max-w-none" />
        <dt className="font-bold">Site</dt>
        <span aria-hidden className="ml-1">
          :
        </span>
        <dd className="ml-1">{entry.site}</dd>
      </dl>
      <div className="flex flex-col items-center gap-4.5">
        <span className="text-lg leading-none font-bold">Queue No.</span>
        <span className="flex h-9.25 w-39.75 items-center justify-center rounded-field border border-black bg-white">
          {entry.queueNumber}
        </span>
      </div>
    </div>
  );
}
