import type { PriorityChoice } from '../../../../data/incidentReport';
import type { IncidentPriority } from '../../../incident-report/types';

/** Critical text colour is from Figma; the others follow the priority colours used elsewhere. */
const TEXT: Record<IncidentPriority, string> = {
  critical: 'text-priority-critical',
  high: 'text-warning',
  medium: 'text-primary',
  low: 'text-success',
};

/** "Urgency / priority level" box: warning icon, priority and its meaning (Figma 1516:11875). */
export function PriorityBox({ priority }: { priority: PriorityChoice }) {
  return (
    <div className="flex h-33 w-review-box flex-col rounded-search border border-review-box-border bg-review-box pt-4.5 pl-26.25">
      <span className="ml-12.25 text-body leading-normal font-bold text-review-label">URGENCY / PRIORITY LEVEL</span>
      <div className="mt-4 flex items-start gap-2.25">
        <img src={priority.icon} alt="" className="mt-1.75 size-10" />
        <div className="flex flex-col leading-normal">
          <span className={`font-heading text-card-title ${TEXT[priority.value]}`}>{priority.label}</span>
          <span className="text-body text-placeholder">{priority.description}</span>
        </div>
      </div>
    </div>
  );
}
