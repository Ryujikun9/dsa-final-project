import { useState } from 'react';
import { useSearchParams } from 'react-router';
import filterIcon from '../../../assets/admin/inventory/filter-navy.svg';
import searchIcon from '../../../assets/records/search.svg';
import { ADMIN_INCIDENT_TICKETS, INCIDENT_REPORT_DETAILS, type DateFilter } from '../../../data/admin/incidentReports';
import { INCIDENT_TICKETS } from '../../../data/tickets';
import type { ReportFilters } from '../../../features/admin/incident-report/components/ReportFilterBar';
import { REPORT_PARAM } from '../../../routes';
import type { IncidentTicket } from '../../../types/dashboard';
import { MobileTicketCard } from '../../features/incident-report/track/MobileTicketCard';
import { MobileReportFilterSheet } from './MobileReportFilterSheet';
import { MobileReportReviewSheet } from './MobileReportReviewSheet';

/** Same list as desktop: the dashboard reports first, then the public Track Status tickets. */
const TICKETS = [...ADMIN_INCIDENT_TICKETS, ...INCIDENT_TICKETS];
const NO_FILTERS: ReportFilters = { search: '', status: 'all', priority: 'all', date: 'all' };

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
 * Admin Incident Report on mobile (Figma Incident Report 1733:16614): search, a Filter button in
 * place of the desktop dropdowns, and the ticket cards with View Report. View Report slides up the
 * report panel (Figma 1956:24337). The open report is ?report=<ticket id>, like desktop, so the
 * dashboard Incidents can open it directly.
 */
export function MobileAdminIncidentReportPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const openId = searchParams.get(REPORT_PARAM);
  const ticket = TICKETS.find((item) => item.id === openId);
  const detail = openId ? INCIDENT_REPORT_DETAILS[openId] : undefined;
  const shown = TICKETS.filter((item) => matches(item, filters));
  const activeFilters = [filters.status, filters.priority, filters.date].filter((value) => value !== 'all').length;

  const open = (id: string) => setSearchParams({ [REPORT_PARAM]: id });
  const close = () => setSearchParams({}, { replace: true });

  return (
    <section aria-labelledby="mobile-admin-tickets-title" className="flex flex-col px-6 pt-6 pb-8">
      <h1 id="mobile-admin-tickets-title" className="text-2xl leading-tight font-bold text-navy">
        Active &amp; Recent Incident Tickets
      </h1>
      <p className="mt-0.5 text-sm text-ticket-ink">Live dispatch updates from Barangay Action Center</p>

      <div className="mt-4 flex gap-2">
        <label className="flex h-9.5 min-w-0 flex-1 items-center gap-2 rounded-full bg-card pl-3 shadow-raised focus-within:ring-2 focus-within:ring-primary">
          <img src={searchIcon} alt="" className="h-4.5 w-4.25 shrink-0" />
          <input
            type="search"
            value={filters.search}
            onChange={(event) => setFilters({ ...filters, search: event.target.value })}
            placeholder="Search Ticket ID or Purok"
            aria-label="Search Ticket ID or Purok"
            className="h-full min-w-0 flex-1 bg-transparent pr-3 text-sm text-ink-soft outline-none placeholder:text-placeholder"
          />
        </label>
        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          aria-haspopup="dialog"
          className="flex h-9.5 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-card px-3.5 text-sm font-bold text-ink-soft shadow-raised"
        >
          <img src={filterIcon} alt="" className="h-3.25 w-4" />
          Filter
          {activeFilters > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-navy text-xs text-white">{activeFilters}</span>
          )}
        </button>
      </div>
      <p className="mt-3 text-xs font-medium text-ticket-ink">
        Showing {shown.length} of {TICKETS.length} reports
      </p>

      <div className="mt-3 flex flex-col gap-5">
        {shown.map((item) => (
          <MobileTicketCard
            key={item.id}
            ticket={item}
            action={
              INCIDENT_REPORT_DETAILS[item.id] ? (
                <button
                  type="button"
                  onClick={() => open(item.id)}
                  className="flex h-9.5 w-full cursor-pointer items-center justify-center rounded-card border border-chip-border bg-ink text-sm font-bold text-white shadow-raised hover:bg-navy"
                >
                  View Report
                </button>
              ) : null
            }
          />
        ))}
        {shown.length === 0 && (
          <p className="rounded-search bg-card py-8 text-center text-base text-ticket-ink shadow-raised">No reports match these filters.</p>
        )}
      </div>

      {filterOpen && <MobileReportFilterSheet filters={filters} onChange={setFilters} onClose={() => setFilterOpen(false)} />}
      {ticket && detail && <MobileReportReviewSheet ticket={ticket} detail={detail} onClose={close} />}
    </section>
  );
}
