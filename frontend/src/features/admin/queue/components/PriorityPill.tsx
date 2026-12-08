import type { QueuePriority } from '../../../../data/admin/queue';

const PILL: Record<QueuePriority, { label: string; className: string }> = {
  high: { label: 'High', className: 'bg-aq-high text-aq-high-ink' },
  mid: { label: 'Mid', className: 'bg-aq-mid text-aq-mid-ink' },
  low: { label: 'Low', className: 'bg-aq-low text-navy' },
};

/** Priority tag: High (red), Mid (amber), Low (blue). `outlined` is the bordered Queue Overview version. */
export function PriorityPill({ priority, outlined = false }: { priority: QueuePriority; outlined?: boolean }) {
  const pill = PILL[priority];
  if (outlined) {
    return (
      <span
        className={`flex h-7.25 w-42.25 items-center justify-center rounded-card border border-aq-high-border font-display text-aq-cell font-bold ${pill.className}`}
      >
        {pill.label} Priority
      </span>
    );
  }
  return (
    <span className={`flex h-9.5 w-16.25 items-center justify-center rounded-card font-display text-aq-cell font-bold ${pill.className}`}>
      {pill.label}
    </span>
  );
}
