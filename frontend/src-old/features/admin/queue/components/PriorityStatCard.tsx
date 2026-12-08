import peopleHigh from '../../../../assets/admin/queue/people-high.svg';
import peopleLow from '../../../../assets/admin/queue/people-low.svg';
import peopleMid from '../../../../assets/admin/queue/people-mid.svg';
import starHigh from '../../../../assets/admin/queue/star-high.svg';
import starLow from '../../../../assets/admin/queue/star-low.svg';
import starMid from '../../../../assets/admin/queue/star-mid.svg';
import type { QueuePriority } from '../../../../data/admin/queue';

const CARD: Record<QueuePriority, { title: string; bg: string; ink: string; star: string; people: string }> = {
  high: { title: 'High Priority', bg: 'bg-aq-high', ink: 'text-aq-high-title', star: starHigh, people: peopleHigh },
  mid: { title: 'Mid Priority', bg: 'bg-aq-mid', ink: 'text-aq-mid-title', star: starMid, people: peopleMid },
  low: { title: 'Low Priority', bg: 'bg-aq-low-card', ink: 'text-aq-low-title', star: starLow, people: peopleLow },
};

/** One of the three colored totals (Figma 1617:13679 / 13680 / 13682). */
export function PriorityStatCard({ priority, total }: { priority: QueuePriority; total: number }) {
  const card = CARD[priority];
  return (
    <section className={`relative h-38.25 rounded-[19px] ${card.bg}`}>
      <img src={card.star} alt="" className="absolute top-3.5 left-8" />
      <h2 className={`absolute top-4.75 left-21.25 text-2xl font-bold ${card.ink}`}>{card.title}</h2>
      <p className="absolute top-14 left-20.25 text-aq-title leading-12 font-bold text-black">{total.toLocaleString('en-US')}</p>
      <p className="absolute top-28 left-20.25 text-xl text-black">Total Requests</p>
      <img src={card.people} alt="" className="absolute top-6.75 right-9.5 size-27" />
    </section>
  );
}
