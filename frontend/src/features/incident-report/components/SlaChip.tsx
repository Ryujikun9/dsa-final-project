import { SLA_LABEL } from '../../../data/incidentReport';
import type { IncidentPriority } from '../types';

const SLA_BY_PRIORITY: Record<IncidentPriority, string> = {
  critical: 'SLA: Immediate Dispatch',
  high: SLA_LABEL,
  medium: 'SLA: < 45 mins dispatch',
  low: 'SLA: Scheduled Queue',
};

/** Dark SLA pill beside the priority label. */
export function SlaChip({ priority }: { priority?: IncidentPriority | null }) {
  const label = priority ? SLA_BY_PRIORITY[priority] : SLA_LABEL;
  return (
    <span className="flex h-6.75 min-w-52.5 items-center justify-center gap-2 rounded-pill bg-ink-soft px-3 text-sm font-extrabold text-white">
      <span className={`size-3 rounded-full ${priority === 'critical' ? 'bg-exit' : 'bg-success'}`} />
      {label}
    </span>
  );
}
