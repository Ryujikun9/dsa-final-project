import criticalIcon from '../../../assets/incident-report/alert-ticket-critical.svg';
import highIcon from '../../../assets/incident-report/alert-ticket-high.svg';
import mediumIcon from '../../../assets/incident-report/alert-ticket-medium.svg';
import lowIcon from '../../../assets/incident-report/alert-low.svg';
import type { TicketPriority } from '../../../types/dashboard';

/**
 * Critical and Medium come from Figma; High and Low follow the same pattern.
 * High uses the Figma warning triangle (643:1632) in a darker orange so it shows on the orange badge,
 * and its shorter label sits centered with the icon instead of spread to the edges.
 */
const TONES: Record<TicketPriority, { bg: string; icon: string; layout: string }> = {
  critical: { bg: 'bg-exit', icon: criticalIcon, layout: 'justify-between pr-4.75 pl-4' },
  high: { bg: 'bg-warning', icon: highIcon, layout: 'justify-center gap-3.5' },
  medium: { bg: 'bg-primary', icon: mediumIcon, layout: 'justify-between pr-4.75 pl-4' },
  low: { bg: 'bg-success', icon: lowIcon, layout: 'justify-between pr-4.75 pl-4' },
};

/** Solid priority badge with a warning triangle. */
export function TicketPriorityBadge({ priority }: { priority: TicketPriority }) {
  const { bg, icon, layout } = TONES[priority];
  return (
    <span className={`flex h-10 w-41.25 items-center rounded-card shadow-raised ${layout} ${bg}`}>
      <span className="text-button font-black text-white uppercase">{priority}</span>
      <img src={icon} alt="" className="size-7" />
    </span>
  );
}
