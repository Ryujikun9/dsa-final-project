import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { FilterDropdown, type FilterOption } from '../../components/FilterDropdown';
import { SearchInput } from '../../components/SearchInput';
import { listIncidents, subscribeToIncidentChanges } from '../../services/api';
import type { IncidentTicket, TicketPriority, TicketStatus } from '../../types/dashboard';
import { useOptionalIncidentReportForm } from './IncidentReportLayout';
import type { IncidentResponseDto } from './types';
import { TicketCard } from './track/TicketCard';

interface TrackStatusPageProps {
  /** Admin only: a button on each ticket card (View Report). Public Track Status passes nothing. */
  renderAction?: (ticket: IncidentTicket) => ReactNode;
  /** Admin only: optional static/custom tickets to list. Public Track Status fetches from /api/incidents. */
  tickets?: readonly IncidentTicket[];
}

/** Status dropdown (Figma 653:2071). "Hold / Escalated" lists VERIFIED tickets, which the pill also labels that way. */
const STATUS_FILTER_OPTIONS: readonly FilterOption[] = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'PENDING', label: 'Pending Review' },
  { value: 'DISPATCHED', label: 'Dispatched' },
  { value: 'IN_PROGRESS', label: 'On-Going' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'REJECTED', label: 'Rejected / Invalid' },
  { value: 'VERIFIED', label: 'Hold / Escalated' },
];

function formatCategoryLabel(category: string): string {
  const lower = category.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

function formatReportedTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function mapDtoToTicket(dto: IncidentResponseDto): IncidentTicket {
  return {
    id: dto.referenceNumber,
    priority: (dto.priority?.toLowerCase() || 'medium') as TicketPriority,
    category: dto.subCategory
      ? `${formatCategoryLabel(dto.category || 'OTHER')} • ${dto.subCategory}`
      : formatCategoryLabel(dto.category || 'OTHER'),
    location: dto.locationText || `GPS (${dto.latitude.toFixed(4)}, ${dto.longitude.toFixed(4)})`,
    status: (dto.status?.toLowerCase() || 'pending') as TicketStatus,
    summary: dto.description,
    responseUnit: dto.assignedResponseUnit || 'Pending Assignment',
    authoritiesNotified: dto.authoritiesNotifiedDetail || (dto.authoritiesNotified ? 'Yes (Police / 911 / BFP)' : 'No (Handled by Barangay Desk)'),
    dispatchUpdate: dto.dispatchUpdate || dto.slaTarget || 'Awaiting dispatch',
    reportedAt: formatReportedTime(dto.reportedAt),
    reportedBy: dto.reporterName || 'Confidential Reporter',
    queueingNumber: dto.queueingNumber,
    slaTarget: dto.slaTarget,
    timeline: dto.timeline,
    evidenceFiles: dto.evidenceFiles,
  };
}

/** Incident Report - Track Status (flow screen 13). Supports live /api/incidents and admin renderAction prop. */
export function TrackStatusPage({ renderAction, tickets: providedTickets }: TrackStatusPageProps = {}) {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const isAdmin = location.pathname.startsWith('/admin');
  const formCtx = useOptionalIncidentReportForm();
  const categoryFilter = searchParams.get('category')?.toUpperCase() || undefined;

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [fetchedTickets, setFetchedTickets] = useState<IncidentTicket[]>([]);
  const [loading, setLoading] = useState<boolean>(!providedTickets);
  const [error, setError] = useState<string | null>(null);

  const fetchTickets = useCallback(async () => {
    if (providedTickets) return;
    setError(null);
    try {
      const scope =
        statusFilter === 'ALL' || statusFilter === 'ACTIVE' || statusFilter === 'RESOLVED'
          ? statusFilter
          : undefined;
      const status = scope ? undefined : statusFilter;

      const data = await listIncidents({
        scope,
        status,
        category: categoryFilter,
        q: searchQuery.trim() || undefined,
        view: isAdmin ? 'admin' : 'public',
      });
      setFetchedTickets(data.map(mapDtoToTicket));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load incident tickets.');
    } finally {
      setLoading(false);
    }
  }, [providedTickets, statusFilter, categoryFilter, searchQuery, isAdmin]);

  useEffect(() => {
    if (providedTickets) return;
    const timer = window.setTimeout(() => {
      void fetchTickets();
    }, 100);
    const unsubscribe = subscribeToIncidentChanges(() => {
      void fetchTickets();
    });
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [providedTickets, fetchTickets]);

  const handleUpdated = () => {
    void fetchTickets();
    void formCtx?.refreshSummary();
  };

  const visibleTickets = providedTickets
    ? providedTickets.filter((ticket) => {
        if (statusFilter !== 'ALL') {
          if (statusFilter === 'ACTIVE' && (ticket.status === 'resolved' || ticket.status === 'closed')) return false;
          if (statusFilter !== 'ACTIVE' && ticket.status.toUpperCase() !== statusFilter) return false;
        }
        if (searchQuery.trim()) {
          const q = searchQuery.trim().toLowerCase();
          return ticket.id.toLowerCase().includes(q) || ticket.location.toLowerCase().includes(q);
        }
        return true;
      })
    : fetchedTickets;

  return (
    <section aria-labelledby="track-status-title" className="pr-13.75 pl-16.75">
      <header className="flex items-center">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <h1 id="track-status-title" className="font-heading text-[26px] leading-normal font-black tracking-[0.02em] text-navy">
              Active &amp; Recent Incident Tickets
            </h1>
            {categoryFilter && (
              <button
                type="button"
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.delete('category');
                  setSearchParams(next, { replace: true });
                }}
                className="cursor-pointer rounded-pill border border-primary/40 bg-white px-3 py-0.5 text-xs font-bold text-primary hover:bg-primary/5"
              >
                {formatCategoryLabel(categoryFilter)} ×
              </button>
            )}
          </div>
          <p className="text-base leading-normal font-light text-ticket-ink">Live dispatch updates from Barangay 1 Action Center</p>
        </div>
        <div className="ml-auto flex gap-4">
          <FilterDropdown
            variant="raised"
            label="All Statuses"
            options={STATUS_FILTER_OPTIONS}
            value={statusFilter}
            onSelect={setStatusFilter}
          />
          <SearchInput
            variant="compact"
            placeholder="Search Ticket ID or Purok"
            label="Search Ticket ID or Purok"
            onSearch={setSearchQuery}
          />
        </div>
      </header>
      <div className={`mt-6 flex flex-col ${renderAction ? 'gap-7.25' : 'gap-5.75'}`}>
        {loading && visibleTickets.length === 0 ? (
          <p className="rounded-sheet bg-card px-8 py-6 text-lg font-semibold text-placeholder shadow-raised">
            Loading incident tickets...
          </p>
        ) : error ? (
          <p role="alert" className="rounded-sheet bg-card px-8 py-6 text-lg font-semibold text-exit shadow-raised">
            {error}
          </p>
        ) : visibleTickets.length === 0 ? (
          <p className="rounded-sheet bg-card px-8 py-6 text-lg font-semibold text-placeholder shadow-raised">
            No incident tickets found matching your filter.
          </p>
        ) : (
          visibleTickets.map((ticket) => (
            <TicketCard
              key={`${ticket.id}-${ticket.status}-${ticket.responseUnit}-${ticket.dispatchUpdate}`}
              ticket={ticket}
              isAdmin={isAdmin}
              onUpdated={handleUpdated}
              action={renderAction?.(ticket)}
            />
          ))
        )}
      </div>
    </section>
  );
}
