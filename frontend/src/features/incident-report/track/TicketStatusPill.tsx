import type { TicketStatus } from '../../../types/dashboard';

const TONES: Record<TicketStatus, { pill: string; dot: string; label: string }> = {
  dispatched: { pill: 'bg-status-dispatched text-status-dispatched-ink pl-5.25', dot: 'bg-status-dispatched-ink', label: 'Dispatched' },
  resolved: { pill: 'bg-status-resolved text-status-resolved-ink pl-8', dot: 'bg-status-resolved-ink', label: 'Resolved' },
};

/** Rounded status pill with a coloured dot. */
export function TicketStatusPill({ status }: { status: TicketStatus }) {
  const { pill, dot, label } = TONES[status];
  return (
    <span className={`flex h-10 w-42.5 items-center gap-2 rounded-pill text-button font-semibold shadow-raised ${pill}`}>
      <span className={`size-3.75 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
