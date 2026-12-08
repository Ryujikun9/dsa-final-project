import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { ADMIN_INCIDENT_TICKETS, INCIDENT_REPORT_DETAILS, type DateFilter } from '../../../data/admin/incidentReports';
import { INCIDENT_TICKETS } from '../../../data/tickets';
import { REPORT_PARAM } from '../../../routes';
import type { IncidentTicket } from '../../../types/dashboard';
import { TicketCard } from '../../incident-report/track/TicketCard';
import { ReportFilterBar, type ReportFilters } from './components/ReportFilterBar';
import { ReportReviewModal } from './components/ReportReviewModal';
import { ViewReportButton } from './components/ViewReportButton';

/** Admin tickets (from the dashboard Incidents) first, then the public Track Status tickets. */
const TICKETS = [...ADMIN_INCIDENT_TICKETS, ...INCIDENT_TICKETS];

const NO_FILTERS: ReportFilters = { search: '', status: 'all', priority: 'all', date: 'all' };

/** Every mock ticket was reported "Today", so Today and Last 24 Hours match them all. */
const matchesDate = (ticket: IncidentTicket, date: DateFilter) => {
  const today = ticket.reportedAt.startsWith('Today');
  return date === 'all' || (date === 'earlier' ? !today : today);
};

const matches = (ticket: IncidentTicket, { search, status, priority, date }: ReportFilters) => {
  const query = search.trim().toLowerCase();
  return (
    (status === 'all' || ticket.status === status) &&
    (priority === 'all' || ticket.priority === priority) &&
    matchesDate(ticket, date) &&
    (!query || ticket.id.toLowerCase().includes(query) || ticket.location.toLowerCase().includes(query))
  );
};

/**
 * Admin Incident Report (Figma 1503:9189), the same in the during- and after-typhoon views:
 * a filter bar over the ticket list, with View Report on each card. View Report opens the
 * scrollable report panel (Figma 1571:11723). The open report lives in ?report=<ticket id>,
 * so the dashboard Incidents can link straight to it. Filters only narrow the mock list.
 */
export function AdminIncidentReportPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(NO_FILTERS);
  const openId = searchParams.get(REPORT_PARAM);
  const ticket = TICKETS.find((item) => item.id === openId);
  const detail = openId ? INCIDENT_REPORT_DETAILS[openId] : undefined;
  const shown = TICKETS.filter((item) => matches(item, filters));

  const open = (id: string) => setSearchParams({ [REPORT_PARAM]: id });
  const close = () => setSearchParams({}, { replace: true });

  return (
    <section aria-labelledby="admin-tickets-title" className="pt-15.5 pr-24.5 pb-13.25 pl-25.5">
      <header className="flex items-end justify-between">
        <div className="flex flex-col gap-1.75">
          <h1 id="admin-tickets-title" className="text-step-title font-bold text-navy">
            Active &amp; Recent Incident Tickets
          </h1>
          <p className="text-xl leading-normal text-ticket-ink">Live dispatch updates from Barangay Action Center</p>
        </div>
        <p className="flex h-8.5 items-center rounded-pill bg-showing px-4.5 text-base font-medium text-ticket-ink">
          Showing {shown.length} of {TICKETS.length} reports
        </p>
      </header>
      <ReportFilterBar filters={filters} onChange={setFilters} />
      <div className="mt-4.75 flex flex-col gap-7.25">
        {shown.map((item) => (
          <TicketCard
            key={item.id}
            ticket={item}
            action={INCIDENT_REPORT_DETAILS[item.id] ? <ViewReportButton onClick={() => open(item.id)} /> : null}
          />
        ))}
        {shown.length === 0 && (
          <p className="rounded-search bg-card py-10 text-center text-xl text-ticket-ink shadow-raised">
            No reports match these filters.
          </p>
        )}
      </div>
      {ticket && detail && <ReportReviewModal ticket={ticket} detail={detail} onClose={close} />}
    </section>
  );
}
