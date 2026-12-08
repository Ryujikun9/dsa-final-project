import arrowDownIcon from '../../../../assets/records/arrow-down.svg';
import { INCIDENT_TICKETS } from '../../../../data/tickets';
import { MobileTicketCard } from './MobileTicketCard';

/** Incident Report - Track Status on mobile. Static tickets, no filtering, like desktop. */
export function MobileTrackStatusPage() {
  const handleStatusFilter = () => {
    // TODO(unconnected): All Statuses dropdown has no prototype action, same as desktop.
  };

  return (
    <section aria-label="Active and recent incident tickets" className="-mx-1 flex flex-col pt-6">
      <p className="pr-12 text-sm text-ticket-ink">Live dispatch updates from Barangay Action Center</p>
      <button
        type="button"
        onClick={handleStatusFilter}
        aria-haspopup="listbox"
        className="mt-3.5 flex h-mobile-filter-h w-mobile-filter cursor-pointer items-center justify-between self-end rounded-search bg-card pr-1.5 pl-2.5 text-sm font-bold text-ink-soft shadow-raised"
      >
        All Statuses
        <img src={arrowDownIcon} alt="" className="size-6" />
      </button>
      <div className="mt-3 flex flex-col gap-5">
        {INCIDENT_TICKETS.map((ticket) => (
          <MobileTicketCard key={ticket.id} ticket={ticket} />
        ))}
      </div>
    </section>
  );
}
