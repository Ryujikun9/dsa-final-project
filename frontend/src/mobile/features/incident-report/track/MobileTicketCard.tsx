import criticalIcon from '../../../../assets/incident-report/alert-ticket-critical.svg';
import mediumIcon from '../../../../assets/incident-report/alert-ticket-medium.svg';
import highIcon from '../../../../assets/incident-report/alert-high.svg';
import lowIcon from '../../../../assets/incident-report/alert-low.svg';
import type { IncidentTicket, TicketPriority, TicketStatus } from '../../../../types/dashboard';

/** Same colours and icons as the desktop priority badge. */
const PRIORITY: Record<TicketPriority, { bg: string; icon: string }> = {
  critical: { bg: 'bg-exit', icon: criticalIcon },
  high: { bg: 'bg-warning', icon: highIcon },
  medium: { bg: 'bg-primary', icon: mediumIcon },
  low: { bg: 'bg-success', icon: lowIcon },
};

/** Same colours as the desktop status pill. */
const STATUS: Record<TicketStatus, { pill: string; dot: string; label: string }> = {
  pending: { pill: 'bg-banner-high/70 text-banner-high-ink', dot: 'bg-warning', label: 'Pending' },
  verified: { pill: 'bg-banner-medium/70 text-banner-medium-ink', dot: 'bg-primary', label: 'Verified' },
  dispatched: { pill: 'bg-status-dispatched text-status-dispatched-ink', dot: 'bg-status-dispatched-ink', label: 'Dispatched' },
  in_progress: { pill: 'bg-status-dispatched text-status-dispatched-ink', dot: 'bg-status-dispatched-ink', label: 'In Progress' },
  resolved: { pill: 'bg-status-resolved text-status-resolved-ink', dot: 'bg-status-resolved-ink', label: 'Resolved' },
  closed: { pill: 'bg-status-resolved text-status-resolved-ink', dot: 'bg-status-resolved-ink', label: 'Closed' },
  duplicate: { pill: 'bg-panel-grey text-ink-soft', dot: 'bg-ink-soft', label: 'Duplicate' },
  rejected: { pill: 'bg-banner-critical/70 text-banner-critical-ink', dot: 'bg-exit', label: 'Rejected' },
};

/** Long places (Figma: "Purok 4, Rizal Street Corner") use the smaller size and wrap. */
const LONG_PLACE = 12;

function Detail({ label, value, valueClass }: { label: string; value: string; valueClass: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-mobile-ticket-detail tracking-tight whitespace-nowrap text-placeholder">{label}</span>
      <span className={`text-mobile-ticket-detail ${valueClass}`}>{value}</span>
    </div>
  );
}

/** Ticket summary on mobile Track Status. Not clickable, like desktop. */
export function MobileTicketCard({ ticket }: { ticket: IncidentTicket }) {
  const priority = PRIORITY[ticket.priority];
  const status = STATUS[ticket.status] ?? STATUS.pending;
  const longPlace = ticket.location.length > LONG_PLACE;

  return (
    <article
      aria-labelledby={`mobile-ticket-${ticket.id}`}
      className="flex min-h-mobile-ticket flex-col rounded-mobile-report bg-card px-2.5 pt-5 pb-4 shadow-raised"
    >
      <div className="flex items-center justify-between pl-1.5">
        <h2 id={`mobile-ticket-${ticket.id}`} className="text-mobile-ticket-id font-bold text-ink-soft">
          {ticket.id}
        </h2>
        <span
          className={`flex h-mobile-ticket-status-h w-mobile-ticket-status items-center justify-center gap-2 rounded-pill text-sm font-semibold shadow-raised ${status.pill}`}
        >
          <span className={`size-mobile-ticket-dot rounded-full ${status.dot}`} />
          {status.label}
        </span>
      </div>
      <div className="mt-1.5 flex items-center gap-1.5 pl-1.5">
        <p
          className={`flex-1 font-bold text-navy ${longPlace ? 'text-mobile-ticket-place-long' : 'text-mobile-ticket-place'}`}
        >
          {ticket.location}
        </p>
        <span
          className={`flex h-mobile-ticket-badge-h w-mobile-ticket-badge shrink-0 items-center justify-between rounded-mobile-badge pr-2.5 pl-2 shadow-raised ${priority.bg}`}
        >
          <span className="text-sm font-black text-white uppercase">{ticket.priority}</span>
          <img src={priority.icon} alt="" className="size-mobile-ticket-alert" />
        </span>
        <span className="flex h-mobile-ticket-chip-h w-mobile-ticket-chip shrink-0 items-center justify-center rounded-mobile-badge border border-chip-border bg-card text-sm font-semibold text-ticket-ink shadow-raised">
          {ticket.category}
        </span>
      </div>
      <hr className="mt-2.5 border-ticket-rule" />
      <p className="mt-3.5 px-0.5 text-sm tracking-tight text-ticket-ink">{ticket.summary}</p>
      <hr className="mt-3 border-ticket-rule" />
      <div className="mt-2.5 grid grid-cols-[192px_1fr] gap-x-2 gap-y-3 px-0.5">
        <Detail label="Assigned Response Unit" value={ticket.responseUnit} valueClass="font-bold text-ink-soft" />
        <Detail label="Authorities Notified" value={ticket.authoritiesNotified} valueClass="font-semibold text-success" />
        <Detail label={`Reported By (${ticket.reportedAt})`} value={ticket.reportedBy} valueClass="font-semibold text-black" />
        <Detail label="Dispatch Update" value={ticket.dispatchUpdate} valueClass="font-semibold text-primary" />
      </div>
    </article>
  );
}
