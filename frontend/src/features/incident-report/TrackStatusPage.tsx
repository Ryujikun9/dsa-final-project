import type { ReactNode } from 'react';
import { FilterDropdown } from '../../components/FilterDropdown';
import { SearchInput } from '../../components/SearchInput';
import { INCIDENT_TICKETS } from '../../data/tickets';
import type { IncidentTicket } from '../../types/dashboard';
import { TicketCard } from './track/TicketCard';

interface TrackStatusPageProps {
  /** Admin only: a button on each ticket card (View Report). Public Track Status passes nothing. */
  renderAction?: (ticket: IncidentTicket) => ReactNode;
  /** Admin only: the tickets to list. Public Track Status uses INCIDENT_TICKETS. */
  tickets?: readonly IncidentTicket[];
}

/** Incident Report - Track Status (flow screen 13). Static tickets, no filtering. */
export function TrackStatusPage({ renderAction, tickets = INCIDENT_TICKETS }: TrackStatusPageProps = {}) {
  const handleStatusFilter = () => {
    // TODO(unconnected): All Statuses dropdown has no prototype action (flow doc, screen 13).
  };
  const handleSearch = () => {
    // TODO(unconnected): Search Ticket ID or Purok has no prototype action (flow doc, screen 13).
  };

  return (
    <section aria-labelledby="track-status-title" className="pr-24.5 pl-25.5">
      <header className="flex items-start">
        <div className="flex flex-col gap-1.75">
          <h1 id="track-status-title" className="text-step-title font-bold text-navy">
            Active &amp; Recent Incident Tickets
          </h1>
          <p className="text-xl leading-normal text-ticket-ink">Live dispatch updates from Barangay Action Center</p>
        </div>
        <div className="mt-2.5 mr-8.75 ml-auto flex gap-5.25">
          <FilterDropdown variant="raised" label="All Statuses" onOpen={handleStatusFilter} />
          <SearchInput variant="compact" placeholder="Search Ticket ID or Purok" label="Search Ticket ID or Purok" onSearch={handleSearch} />
        </div>
      </header>
      <div className={`mt-7.25 flex flex-col ${renderAction ? 'gap-7.25' : 'gap-6.5'}`}>
        {tickets.map((ticket) => (
          <TicketCard key={ticket.id} ticket={ticket} action={renderAction?.(ticket)} />
        ))}
      </div>
    </section>
  );
}
