import type { TicketStatus } from '../../../types/dashboard';

const TONES: Record<TicketStatus, { pill: string; dot: string; label: string }> = {
  pending: { pill: 'bg-banner-high/70 text-banner-high-ink pl-6', dot: 'bg-warning', label: 'Pending' },
  verified: { pill: 'bg-banner-medium/70 text-banner-medium-ink pl-6', dot: 'bg-primary', label: 'Verified' },
  dispatched: { pill: 'bg-status-dispatched text-status-dispatched-ink pl-5.25', dot: 'bg-status-dispatched-ink', label: 'Dispatched' },
  in_progress: { pill: 'bg-status-dispatched text-status-dispatched-ink pl-4.5', dot: 'bg-status-dispatched-ink', label: 'In Progress' },
  resolved: { pill: 'bg-status-resolved text-status-resolved-ink pl-8', dot: 'bg-status-resolved-ink', label: 'Resolved' },
  closed: { pill: 'bg-status-resolved text-status-resolved-ink pl-8', dot: 'bg-status-resolved-ink', label: 'Closed' },
  duplicate: { pill: 'bg-panel-grey text-ink-soft pl-6', dot: 'bg-ink-soft', label: 'Duplicate' },
  rejected: { pill: 'bg-banner-critical/70 text-banner-critical-ink pl-6', dot: 'bg-exit', label: 'Rejected' },
};

/** Rounded status pill with a coloured dot. */
export function TicketStatusPill({ status }: { status: TicketStatus }) {
  const tone = TONES[status] ?? TONES.pending;
  return (
    <span className={`flex h-10 w-42.5 items-center gap-2 rounded-pill text-button font-semibold shadow-raised ${tone.pill}`}>
      <span className={`size-3.75 rounded-full ${tone.dot}`} />
      {tone.label}
    </span>
  );
}
