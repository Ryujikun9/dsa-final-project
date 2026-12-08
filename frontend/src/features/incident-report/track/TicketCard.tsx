import type { ReactNode } from 'react';
import type { IncidentTicket } from '../../../types/dashboard';
import { TicketCategoryChip } from './TicketCategoryChip';
import { TicketDetail } from './TicketDetail';
import { TicketPriorityBadge } from './TicketPriorityBadge';
import { TicketStatusPill } from './TicketStatusPill';

interface TicketCardProps {
  ticket: IncidentTicket;
  /** Button at the bottom right (admin: View Report, Figma 1503:9189). The card grows to fit it. */
  action?: ReactNode;
}

/** Ticket summary. Public: non-clickable, no detail screen (flow doc, screen 13). */
export function TicketCard({ ticket, action }: TicketCardProps) {
  return (
    <article
      aria-labelledby={`ticket-${ticket.id}`}
      className={`flex min-w-ticket flex-col rounded-sheet bg-card pt-8 pr-6 pl-8.75 shadow-raised ${action ? 'h-admin-ticket-h' : 'h-ticket-h'}`}
    >
      <div className="flex items-center">
        <h2 id={`ticket-${ticket.id}`} className="w-88.25 text-ticket-id font-bold text-ink-soft">
          {ticket.id}
        </h2>
        <TicketPriorityBadge priority={ticket.priority} />
        <span className="ml-3.75">
          <TicketCategoryChip label={ticket.category} />
        </span>
        <span className="ml-auto">
          <TicketStatusPill status={ticket.status} />
        </span>
      </div>
      <p className="mt-2.75 text-step-title font-bold text-navy">{ticket.location}</p>
      <div className="mr-4.75 flex flex-col">
        <hr className="mt-3.25 border-ticket-rule" />
        <p className="mt-5.75 text-xl leading-normal text-ticket-ink">{ticket.summary}</p>
        <hr className="mt-5.5 border-ticket-rule" />
        <div className="mt-6 flex">
          <TicketDetail className="w-80.75" label="Assigned Response Unit" value={ticket.responseUnit} valueClass="font-bold text-ink-soft" />
          <TicketDetail className="w-71.75" label="Authorities Notified" value={ticket.authoritiesNotified} valueClass="font-semibold text-success" />
          <TicketDetail className="w-53.75" label="Dispatch Update" value={ticket.dispatchUpdate} valueClass="font-semibold text-primary" />
          <TicketDetail label={`Reported By (${ticket.reportedAt})`} value={ticket.reportedBy} valueClass="font-semibold text-black" />
        </div>
      </div>
      {action && <div className="mt-auto mb-5.75 flex justify-end">{action}</div>}
    </article>
  );
}
