import peopleIcon from '../../../../assets/admin/queue/people.svg';
import { queueLabel, toQueuePriority, type ServingSlotDto } from '../../../../services/adminQueue';
import { PriorityPill } from './PriorityPill';

function Slot({ label, slot }: { label: string; slot: ServingSlotDto | null }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-xl leading-6 text-aq-overview-label">{label}</span>
      {slot ? (
        <>
          <span className="text-aq-now leading-10 font-bold text-black">{queueLabel(slot.queueNumber)}</span>
          <span className="font-display text-aq-heading leading-6.5 text-black">{slot.referenceNumber}</span>
          <span className="mt-1.25">
            <PriorityPill priority={toQueuePriority(slot.priorityLevel)} outlined />
          </span>
        </>
      ) : (
        <>
          <span className="text-aq-now leading-10 font-bold text-black/30">—</span>
          <span className="font-display text-aq-heading leading-6.5 text-black/50">No one waiting</span>
        </>
      )}
    </div>
  );
}

/** "Queue Overview" panel (Figma 1769:14301): who is being served now and who is next. */
export function QueueOverviewCard({ serving, next }: { serving: ServingSlotDto | null; next: ServingSlotDto | null }) {
  return (
    <section className="relative h-45.5 min-w-0 flex-570 rounded-[19px] border border-aq-overview-border bg-aq-overview">
      <img src={peopleIcon} alt="" className="absolute top-2.75 left-3.5 size-7.5" />
      <h2 className="absolute top-3 left-13.25 text-aq-heading font-bold text-black">Queue Overview</h2>
      {/* Each slot is centered in its own half, with the divider in the middle of the card. */}
      <div className="absolute inset-x-6 top-11.25 grid grid-cols-[1fr_auto_1fr]">
        <Slot label="Currently Serving" slot={serving} />
        <span aria-hidden className="-mt-5.5 h-34.75 w-px bg-black" />
        <Slot label="Next in Line" slot={next} />
      </div>
    </section>
  );
}
