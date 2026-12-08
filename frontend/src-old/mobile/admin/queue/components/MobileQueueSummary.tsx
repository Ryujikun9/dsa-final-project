import calendarIcon from '../../../../assets/admin/queue/calendar-config.svg';
import dateIcon from '../../../../assets/admin/queue/calendar-filled.svg';
import locationIcon from '../../../../assets/admin/queue/location.svg';
import peopleHigh from '../../../../assets/admin/queue/people-high.svg';
import peopleLow from '../../../../assets/admin/queue/people-low.svg';
import peopleMid from '../../../../assets/admin/queue/people-mid.svg';
import peopleIcon from '../../../../assets/admin/queue/people.svg';
import pencilIcon from '../../../../assets/admin/queue/pencil.svg';
import starHigh from '../../../../assets/admin/queue/star-high.svg';
import starLow from '../../../../assets/admin/queue/star-low.svg';
import starMid from '../../../../assets/admin/queue/star-mid.svg';
import {
  DISTRIBUTION_CONFIG,
  PRIORITY_TOTALS,
  QUEUE_OVERVIEW,
  type QueuePriority,
  type ServingSlot,
} from '../../../../data/admin/queue';
import { PRIORITY_TAG } from './priorityTag';

function ConfigRow({ icon, iconClass, label, value }: { icon: string; iconClass: string; label: string; value: string }) {
  return (
    <p className="flex items-center gap-1.5 text-inv-sm text-black">
      <span className="flex w-5 shrink-0 justify-center">
        <img src={icon} alt="" className={iconClass} />
      </span>
      {label}: <strong className="font-bold">{value}</strong>
    </p>
  );
}

/** "Distribution Configuration" card (Figma 1789:16471): date, location and capacity, with the edit pencil. */
export function MobileDistributionConfigCard() {
  const handleEdit = () => {
    // TODO(unconnected): Edit has no design or action yet, like desktop.
  };

  return (
    <section className="rounded-[19px] border border-aq-config-border bg-aq-config px-4.5 pt-3.5 pb-4">
      <div className="flex items-center gap-1.5 border-b border-aq-rule pb-2.5">
        <img src={calendarIcon} alt="" className="size-6.25" />
        <h2 className="flex-1 text-inv-name font-bold text-black">Distribution Configuration</h2>
        <button type="button" onClick={handleEdit} aria-label="Edit distribution configuration" className="flex size-7 cursor-pointer items-center justify-center rounded-tile hover:bg-black/5">
          <img src={pencilIcon} alt="" className="size-4" />
        </button>
      </div>
      <div className="mt-3 flex flex-col gap-2 pl-2.5">
        <ConfigRow icon={dateIcon} iconClass="size-4" label="Distribution Date" value={DISTRIBUTION_CONFIG.date} />
        <ConfigRow icon={locationIcon} iconClass="size-4.75" label="Location" value={DISTRIBUTION_CONFIG.location} />
        <ConfigRow icon={peopleIcon} iconClass="size-5" label="Capacity" value={DISTRIBUTION_CONFIG.capacity} />
      </div>
    </section>
  );
}

function Slot({ label, slot }: { label: string; slot: ServingSlot }) {
  const tag = PRIORITY_TAG[slot.priority];
  return (
    <div className="flex h-27 min-w-0 flex-1 flex-col items-center justify-center rounded-[7px] border border-[#d6d6d6] bg-white">
      <span className="text-inv-sm text-aq-overview-label">{label}</span>
      <span className="mt-0.5 text-inv-name font-bold text-black">{slot.queueNo}</span>
      <span className="mt-0.5 font-display text-sm text-black">{slot.referenceNo}</span>
      <span className={`mt-1.5 flex h-5.75 w-24.5 items-center justify-center rounded-[11px] border border-aq-high-border font-display text-inv-sm font-bold ${tag.className}`}>
        {tag.label}
      </span>
    </div>
  );
}

/** "Queue Overview" card (Figma 1789:16498): who is being served now and who is next. */
export function MobileQueueOverviewCard() {
  return (
    <section className="rounded-[15px] border border-aq-overview-border bg-aq-overview px-3.25 pt-2.25 pb-3.5">
      <div className="flex items-center gap-2 pl-1.75">
        <img src={peopleIcon} alt="" className="size-7.5" />
        <h2 className="text-inv-name font-bold text-black">Queue Overview</h2>
      </div>
      <div className="mt-0.5 flex gap-2.5">
        <Slot label="Currently Serving" slot={QUEUE_OVERVIEW.serving} />
        <Slot label="Next in Line" slot={QUEUE_OVERVIEW.next} />
      </div>
    </section>
  );
}

const STAT: Record<QueuePriority, { title: string; bg: string; ink: string; star: string; people: string }> = {
  high: { title: 'High Priority', bg: 'bg-aq-high', ink: 'text-aq-high-title', star: starHigh, people: peopleHigh },
  mid: { title: 'Mid Priority', bg: 'bg-aq-mid', ink: 'text-aq-mid-title', star: starMid, people: peopleMid },
  low: { title: 'Low Priority', bg: 'bg-aq-low-card', ink: 'text-aq-low-title', star: starLow, people: peopleLow },
};

/** One of the three coloured totals (Figma 1789:16519 / 16528 / 16536). */
export function MobilePriorityStatCard({ priority }: { priority: QueuePriority }) {
  const card = STAT[priority];
  return (
    <section className={`flex h-19 items-center rounded-[19px] pr-6.5 pl-3.75 ${card.bg}`}>
      <img src={card.star} alt="" className="shrink-0" />
      <div className="ml-4 flex-1">
        <h2 className={`text-inv-heading font-bold ${card.ink}`}>{card.title}</h2>
        <p className="text-base text-black">
          <strong className="text-inv-heading font-bold">{PRIORITY_TOTALS[priority]}</strong> Approved Requests
        </p>
      </div>
      <img src={card.people} alt="" className="size-12.25" />
    </section>
  );
}
