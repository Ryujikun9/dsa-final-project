import peopleIcon from '../../../../assets/admin/queue/people.svg';
import { QUEUE_OVERVIEW, type ServingSlot } from '../../../../data/admin/queue';
import { PriorityPill } from './PriorityPill';

function Slot({ label, slot }: { label: string; slot: ServingSlot }) {
  return (
    <div className="flex w-42.25 flex-col items-center">
      <span className="text-xl leading-6 text-aq-overview-label">{label}</span>
      <span className="text-aq-now leading-10 font-bold text-black">{slot.queueNo}</span>
      <span className="font-display text-aq-heading leading-6.5 text-black">{slot.referenceNo}</span>
      <span className="mt-1.25">
        <PriorityPill priority={slot.priority} outlined />
      </span>
    </div>
  );
}

/** "Queue Overview" panel (Figma 1769:14301): who is being served now and who is next. */
export function QueueOverviewCard() {
  return (
    <section className="relative h-45.5 min-w-0 flex-570 rounded-[19px] border border-aq-overview-border bg-aq-overview">
      <img src={peopleIcon} alt="" className="absolute top-2.75 left-3.5 size-7.5" />
      <h2 className="absolute top-3 left-13.25 text-aq-heading font-bold text-black">Queue Overview</h2>
      <div className="absolute inset-x-0 top-11.25 flex justify-center pl-4">
        <Slot label="Currently Serving" slot={QUEUE_OVERVIEW.serving} />
        <span aria-hidden className="-mt-5.5 ml-8.75 h-34.75 w-px bg-black" />
        <span className="ml-17.75">
          <Slot label="Next in Line" slot={QUEUE_OVERVIEW.next} />
        </span>
      </div>
    </section>
  );
}
