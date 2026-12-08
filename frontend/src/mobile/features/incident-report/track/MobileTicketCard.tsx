import criticalIcon from '../../../../assets/incident-report/alert-ticket-critical.svg';
import mediumIcon from '../../../../assets/incident-report/alert-ticket-medium.svg';
import highIcon from '../../../../assets/incident-report/alert-ticket-high.svg';
import lowIcon from '../../../../assets/incident-report/alert-low.svg';
import type { ReactNode } from 'react';
import type { IncidentTicket, TicketPriority, TicketStatus } from '../../../../types/dashboard';

/** Same colours and warning triangles as the desktop priority badge (High uses the darker orange triangle). */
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
      <span className="text-mobile-ticket-detail tracking-tight text-placeholder">{label}</span>
      <span className={`text-mobile-ticket-detail ${valueClass}`}>{value}</span>
    </div>
  );
}

/** Status pill (Dispatched / Resolved) on a mobile ticket. */
export function MobileTicketStatus({ status: value, width = 'w-mobile-ticket-status shrink-0' }: { status: TicketStatus; width?: string }) {
  const status = STATUS[value];
  return (
    <span
      className={`flex h-mobile-ticket-status-h ${width} items-center justify-center gap-1.5 rounded-pill px-1 text-sm font-semibold whitespace-nowrap shadow-raised ${status.pill}`}
    >
      <span className={`size-mobile-ticket-dot rounded-full ${status.dot}`} />
      {status.label}
    </span>
  );
}

/** Priority badge (CRITICAL, HIGH, ...) with its alert icon on a mobile ticket. */
export function MobileTicketPriority({ priority: value, width = 'w-mobile-ticket-badge shrink-0' }: { priority: TicketPriority; width?: string }) {
  const priority = PRIORITY[value];
  return (
    <span
      className={`flex h-mobile-ticket-badge-h ${width} items-center justify-between rounded-mobile-badge pr-2.5 pl-2 shadow-raised ${priority.bg}`}
    >
      <span className="text-sm font-black text-white uppercase">{value}</span>
      <img src={priority.icon} alt="" className="size-mobile-ticket-alert" />
    </span>
  );
}

/** Category chip (Rescue, Utility, ...) on a mobile ticket. */
export function MobileTicketCategory({ label, width = 'w-mobile-ticket-chip shrink-0' }: { label: string; width?: string }) {
  return (
    <span className={`flex h-mobile-ticket-chip-h ${width} items-center justify-center rounded-mobile-badge border border-chip-border bg-card text-sm font-semibold text-ticket-ink shadow-raised`}>
      {label}
    </span>
  );
}

interface MobileTicketCardProps {
  ticket: IncidentTicket;
  /** Shown under the details, such as the admin View Report button. */
  action?: ReactNode;
}

/** Ticket summary on mobile Track Status (not clickable, like desktop); the admin list adds View Report. */
export function MobileTicketCard({ ticket, action }: MobileTicketCardProps) {
  const longPlace = ticket.location.length > LONG_PLACE;

  return (
    <article
      aria-labelledby={`mobile-ticket-${ticket.id}`}
      className="flex min-h-mobile-ticket flex-col rounded-mobile-report bg-card px-2.5 pt-5 pb-4 shadow-raised"
    >
      <h2 id={`mobile-ticket-${ticket.id}`} className="pl-1.5 text-mobile-ticket-id font-bold text-ink-soft">
        {ticket.id}
      </h2>
      <p className={`mt-0.5 pl-1.5 font-bold text-navy ${longPlace ? 'text-mobile-ticket-place-long' : 'text-mobile-ticket-place'}`}>
        {ticket.location}
      </p>
      {/* Priority, category and status share one line; on narrow phones the category and status shrink. */}
      <div className="mt-2.5 flex items-center gap-1.5 pl-1.5">
        <MobileTicketPriority priority={ticket.priority} />
        <MobileTicketCategory label={ticket.category} width="min-w-0 max-w-mobile-ticket-chip flex-[87_1_0]" />
        <span aria-hidden className="flex-1" />
        <MobileTicketStatus status={ticket.status} width="min-w-0 max-w-mobile-ticket-status flex-[118_1_0]" />
      </div>
      <hr className="mt-2.5 border-ticket-rule" />
      <p className="mt-3.5 px-0.5 text-sm tracking-tight text-ticket-ink">{ticket.summary}</p>
      <hr className="mt-3 border-ticket-rule" />
      <div className="mt-2.5 grid grid-cols-[minmax(0,192px)_minmax(0,1fr)] gap-x-2 gap-y-3 px-0.5">
        <Detail label="Assigned Response Unit" value={ticket.responseUnit} valueClass="font-bold text-ink-soft" />
        <Detail label="Authorities Notified" value={ticket.authoritiesNotified} valueClass="font-semibold text-success" />
        <Detail label={`Reported By (${ticket.reportedAt})`} value={ticket.reportedBy} valueClass="font-semibold text-black" />
        <Detail label="Dispatch Update" value={ticket.dispatchUpdate} valueClass="font-semibold text-primary" />
      </div>
      {action && <div className="mt-4 px-2.5">{action}</div>}
    </article>
  );
}
