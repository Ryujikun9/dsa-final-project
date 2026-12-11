import { PRIORITY_META, priorityCardTitle, type SubCategory } from '../../../data/incidentTriage';
import type { IncidentPriority } from '../types';

/** Border and heading colour per priority. Critical and Medium follow Figma; High and Low use the same badge colours. */
const TONES: Record<IncidentPriority, { border: string; title: string; eyebrow: string }> = {
  critical: { border: 'border-priority-critical', title: 'text-priority-critical', eyebrow: 'text-navy' },
  high: { border: 'border-warning', title: 'text-banner-high-ink', eyebrow: 'text-primary' },
  medium: { border: 'border-primary', title: 'text-navy', eyebrow: 'text-primary' },
  low: { border: 'border-success', title: 'text-success-deep', eyebrow: 'text-primary' },
};

/** "AUTO-ASSIGNED PRIORITY LEVEL" card (Figma: <CATEGORY> AUTO-ASSIGNED PRIORITY LEVEL components). */
export function AutoPriorityCard({ item }: { item: SubCategory }) {
  const tone = TONES[item.priority];
  return (
    <section
      aria-live="polite"
      aria-label="Auto-assigned priority level"
      className={`flex min-h-28 items-center gap-6 rounded-search border bg-card py-2.75 pr-6 pl-5.5 ${tone.border}`}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className={`font-heading text-[13px] leading-normal font-extrabold ${tone.eyebrow}`}>AUTO-ASSIGNED PRIORITY LEVEL</p>
        <p className={`font-heading text-2xl leading-7 font-black ${tone.title}`}>{priorityCardTitle(item)}</p>
        <p className="text-label leading-normal font-medium text-placeholder">Basis: {item.basis}</p>
      </div>
      <span className="flex h-10 w-57.5 shrink-0 items-center justify-center gap-3 rounded-pill bg-ink-soft font-heading text-sm font-extrabold text-white">
        <span className="size-3 rounded-full bg-success" />
        {PRIORITY_META[item.priority].sla}
      </span>
    </section>
  );
}
