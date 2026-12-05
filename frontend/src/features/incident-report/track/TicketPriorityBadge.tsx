import criticalIcon from '../../../assets/incident-report/alert-ticket-critical.svg';
import mediumIcon from '../../../assets/incident-report/alert-ticket-medium.svg';
import highIcon from '../../../assets/incident-report/alert-high.svg';
import lowIcon from '../../../assets/incident-report/alert-low.svg';
import type { TicketPriority } from '../../../types/dashboard';

/** Critical and Medium come from Figma; High and Low follow the same pattern. */
const TONES: Record<TicketPriority, { bg: string; icon: string }> = {
  critical: { bg: 'bg-exit', icon: criticalIcon },
  high: { bg: 'bg-warning', icon: highIcon },
  medium: { bg: 'bg-primary', icon: mediumIcon },
  low: { bg: 'bg-success', icon: lowIcon },
};

/** Solid priority badge with a warning triangle. */
export function TicketPriorityBadge({ priority }: { priority: TicketPriority }) {
  const { bg, icon } = TONES[priority];
  return (
    <span className={`flex h-10 w-41.25 items-center justify-between rounded-card pr-4.75 pl-4 shadow-raised ${bg}`}>
      <span className="text-button font-black text-white uppercase">{priority}</span>
      <img src={icon} alt="" className="size-7" />
    </span>
  );
}
