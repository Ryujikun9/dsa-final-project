import { useEffect, useRef, useState } from 'react';
import calendarIcon from '../../../../assets/admin/queue/calendar-range.svg';
import chevronIcon from '../../../../assets/admin/queue/chevron-down.svg';
import checkGreenIcon from '../../../../assets/admin/queue/check-green.svg';
import circleCheckIcon from '../../../../assets/admin/queue/circle-check.svg';
import docsIcon from '../../../../assets/admin/queue/docs.svg';
import peopleRoofIcon from '../../../../assets/admin/queue/people-roof.svg';
import timeIcon from '../../../../assets/admin/queue/time.svg';
import viewChevronIcon from '../../../../assets/admin/queue/view-chevron.svg';
import { SearchInput } from '../../../../components/SearchInput';
import type { ClaimStatus, HouseholdRequest } from '../../../../data/admin/queue';
import type { BatchSummaryDto } from '../../../../services/adminQueue';
import { BatchHistoryMenu } from './BatchHistoryMenu';
import { DateRangeCalendar, type DateRange } from './DateRangeCalendar';
import { PriorityPill } from './PriorityPill';

type Tab = 'all' | ClaimStatus;

/** Column widths from Figma as shares of the width, so the table can fill wider screens; the grid lines sit on these edges. */
const COLUMNS = 'grid-cols-[52fr_193fr_193fr_89fr_89fr_193fr_193fr_137fr_123fr]';

const HEADERS = [
  '#',
  'Reference No.',
  <>Household<br />Representative</>,
  <>Priority<br />Level</>,
  <>Queue<br />No.</>,
  'Submission Date & Time',
  'Distribution Details',
  'Claim Status',
  'Actions',
];

const TABS: { id: Tab; label: string; icon?: string }[] = [
  { id: 'all', label: 'All Requests' },
  { id: 'unclaimed', label: 'Unclaimed', icon: timeIcon },
  { id: 'claimed', label: 'Claimed', icon: circleCheckIcon },
];

/** Height of the Actions menu (Figma 1851:22050). */
const MENU_HEIGHT = 103;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function parts(key: string) {
  const [y, m, d] = key.split('-').map(Number);
  return { y, m: m - 1, d };
}

/** "Dec 9, 2026", "Dec 9 – 12, 2026" or "Dec 30, 2026 – Jan 2, 2027". */
function rangeLabel({ start, end }: DateRange) {
  if (!start) return 'Select Date Range';
  const a = parts(start);
  if (!end || end === start) return `${MONTHS[a.m]} ${a.d}, ${a.y}`;
  const b = parts(end);
  if (a.y !== b.y) return `${MONTHS[a.m]} ${a.d}, ${a.y} – ${MONTHS[b.m]} ${b.d}, ${b.y}`;
  if (a.m !== b.m) return `${MONTHS[a.m]} ${a.d} – ${MONTHS[b.m]} ${b.d}, ${a.y}`;
  return `${MONTHS[a.m]} ${a.d} – ${b.d}, ${a.y}`;
}

/** "December 9, 2026" and "08:15AM" from 2026-12-09T08:15. */
function submittedLines(at: string) {
  const [date, time] = at.split('T');
  const { y, m, d } = parts(date);
  const [h, min] = time.split(':').map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  return [`${LONG_MONTHS[m]} ${d}, ${y}`, `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}${h < 12 ? 'AM' : 'PM'}`];
}

function matches(request: HouseholdRequest, tab: Tab, query: string, range: DateRange) {
  if (tab !== 'all' && request.status !== tab) return false;
  const q = query.trim().toLowerCase();
  if (q && ![request.referenceNo, request.representative, request.queueNo].some((v) => v.toLowerCase().includes(q))) return false;
  const day = request.submittedAt.slice(0, 10);
  const end = range.end ?? range.start;
  if (range.start && end && (day < range.start || day > end)) return false;
  return true;
}

function ClaimPill({ status }: { status: ClaimStatus }) {
  return (
    <span
      className={`flex h-11.25 w-26.25 items-center justify-center rounded-card font-display text-aq-cell ${
        status === 'claimed' ? 'bg-aq-claimed text-aq-claimed-ink' : 'bg-aq-unclaimed text-black'
      }`}
    >
      {status === 'claimed' ? 'Claimed' : 'Unclaimed'}
    </span>
  );
}

/**
 * "Household Request History" table (Figma 1771:9323 with its three tab states, plus the date range and filter of 895:5101).
 * Tabs, search and the date range filter the rows; the list scrolls inside the table.
 * View opens the Actions menu (Figma 1851:21623 / 1851:22050): Household Details or Mark as Claimed.
 */
interface HouseholdRequestTableProps {
  /** Every request from the backend (waiting ones first, in serving order). */
  requests: readonly HouseholdRequest[];
  /** Claim status, including rows marked as claimed on this page. */
  statusOf: (request: HouseholdRequest) => ClaimStatus;
  onMarkClaimed: (id: number) => void;
  onOpenDetails: (id: number) => void;
  /** Shown in the table body while loading or when the backend can't be reached. */
  emptyMessage?: string;
  /** Past and current batches for the history menu (filter icon). */
  batches: readonly BatchSummaryDto[];
  /** Batch whose history is shown, or null for the live queue. */
  viewBatch: number | null;
  onViewBatch: (batch: number | null) => void;
}

export function HouseholdRequestTable({
  requests,
  statusOf,
  onMarkClaimed,
  onOpenDetails,
  emptyMessage,
  batches,
  viewBatch,
  onViewBatch,
}: HouseholdRequestTableProps) {
  const [tab, setTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  const [calendarOpen, setCalendarOpen] = useState(false);
  const rangeRef = useRef<HTMLDivElement>(null);
  /** Open Actions menu: its row and where it sits inside the table. */
  const [menu, setMenu] = useState<{ id: number; top: number; right: number } | null>(null);
  const tableRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!calendarOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (!rangeRef.current?.contains(event.target as Node)) setCalendarOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCalendarOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [calendarOpen]);

  useEffect(() => {
    if (!menu) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Element;
      if (!menuRef.current?.contains(target) && !target.closest('[data-actions-button]')) setMenu(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenu(null);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menu]);

  /** Opens the Actions menu under its button. The admin canvas is zoomed, so rects are scaled back first. */
  const toggleMenu = (id: number, button: HTMLElement) => {
    if (menu?.id === id) return setMenu(null);
    const table = tableRef.current;
    if (!table) return;
    const box = table.getBoundingClientRect();
    const scale = box.width / table.offsetWidth || 1;
    const rect = button.getBoundingClientRect();
    const below = (rect.bottom - box.top) / scale + 4;
    // Near the bottom of the table the menu opens above the button instead.
    const top = below + MENU_HEIGHT > table.offsetHeight ? (rect.top - box.top) / scale - MENU_HEIGHT - 4 : below;
    setMenu({ id, top, right: (box.right - rect.right) / scale });
  };

  const choose = (action: (id: number) => void, id: number) => {
    setMenu(null);
    action(id);
  };

  const claimedCount = requests.filter((request) => statusOf(request) === 'claimed').length;
  const counts: Record<Tab, number> = {
    all: requests.length,
    unclaimed: requests.length - claimedCount,
    claimed: claimedCount,
  };
  const menuRow = menu ? requests.find((request) => request.id === menu.id) : undefined;

  const rows = requests.map((request) => ({ ...request, status: statusOf(request) })).filter((request) =>
    matches(request, tab, query, range),
  );

  return (
    <section ref={tableRef} className="relative h-121.5 w-full border border-aq-table-border bg-white">
      <img src={peopleRoofIcon} alt="" className="absolute top-3 left-5.25 size-6.75" />
      <h2 className="absolute top-3.75 left-14.25 font-display text-xl font-bold text-black">Household Request History</h2>

      {/* Tabs stretch across the free width, at the search bar's height. */}
      <div className="absolute top-12.75 right-4 left-6.25 flex items-center gap-2.5">
        <div role="tablist" aria-label="Claim status" className="mr-6 flex min-w-0 flex-1 gap-2.5">
          {TABS.map((item) => {
            const active = item.id === tab;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`flex h-12.5 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-tile font-display text-sm leading-tight transition ${
                  active ? 'bg-aq-tab-active text-white' : 'bg-aq-tab text-black hover:bg-aq-overview-border'
                }`}
              >
                {item.icon && <img src={item.icon} alt="" className={`size-6 shrink-0 ${active ? 'brightness-0 invert' : ''}`} />}
                <span className="flex flex-col items-center">
                  <span>{item.label}</span>
                  <span>({counts[item.id]})</span>
                </span>
              </button>
            );
          })}
        </div>

        <SearchInput variant="table" label="Search by reference no. or name" placeholder="Reference No. or Name" onSearch={setQuery} />

        <div ref={rangeRef} className="relative z-20 ml-3.5">
          <button
            type="button"
            onClick={() => setCalendarOpen((open) => !open)}
            aria-expanded={calendarOpen}
            aria-haspopup="dialog"
            className={`relative flex h-12.5 w-60 cursor-pointer items-center rounded-search bg-white pl-14.25 text-left text-aq-range text-black shadow-raised transition hover:bg-card ${
              calendarOpen ? 'ring-2 ring-aq-tab-active' : ''
            }`}
          >
            <img src={calendarIcon} alt="" className="absolute top-3.25 left-5 size-6" />
            <span className="truncate pr-10">{rangeLabel(range)}</span>
            <img src={chevronIcon} alt="" className={`absolute top-4.25 right-3.5 size-5.25 transition ${calendarOpen ? 'rotate-180' : ''}`} />
          </button>
          {calendarOpen && (
            <div className="absolute top-14.5 right-0">
              <DateRangeCalendar range={range} onChange={setRange} initialMonth={range.start ?? `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-01`} />
            </div>
          )}
        </div>

        <BatchHistoryMenu batches={batches} selected={viewBatch} onSelect={onViewBatch} />
      </div>

      {/* Column lines, from the header to the bottom of the table. */}
      <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-30 bottom-0 grid ${COLUMNS}`}>
        {HEADERS.slice(0, -1).map((_, index) => (
          <span key={index} className="border-r border-aq-grid" />
        ))}
      </div>

      <div role="table" aria-label="Household Request History" className="absolute inset-x-0 top-30 bottom-0 flex flex-col">
        <div role="row" className={`grid h-13 shrink-0 border-y-2 border-aq-grid bg-aq-tab ${COLUMNS}`}>
          {HEADERS.map((header, index) => (
            <span
              key={index}
              role="columnheader"
              className="flex items-center justify-center text-center font-display text-base leading-tight font-bold text-black"
            >
              {header}
            </span>
          ))}
        </div>
        <div role="rowgroup" onScroll={() => setMenu(null)} className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto">
          {rows.map((request, index) => {
            const [day, time] = submittedLines(request.submittedAt);
            return (
              <div role="row" key={request.id} className={`grid h-17.5 shrink-0 border-b border-aq-grid text-black ${COLUMNS}`}>
                <span role="cell" className="flex items-center justify-center text-xl">{index + 1}</span>
                <span role="cell" className="flex items-center justify-center font-display text-aq-heading">{request.referenceNo}</span>
                <span role="cell" className="flex items-center justify-center font-display text-aq-heading">{request.representative}</span>
                <span role="cell" className="flex items-center justify-center"><PriorityPill priority={request.priority} /></span>
                <span role="cell" className="flex items-center justify-center text-aq-cell">{request.queueNo}</span>
                <span role="cell" className="flex flex-col items-center justify-center text-aq-cell leading-tight">
                  <span>{day}</span>
                  <span>{time}</span>
                </span>
                <span role="cell" className="flex flex-col items-center justify-center text-aq-cell leading-tight">
                  <span>{request.distributionDate}</span>
                  <span>{request.distributionSlot}</span>
                </span>
                <span role="cell" className="flex items-center justify-center"><ClaimPill status={request.status} /></span>
                <span role="cell" className="flex items-center justify-center">
                  <button
                    type="button"
                    data-actions-button
                    onClick={(event) => toggleMenu(request.id, event.currentTarget)}
                    aria-label={`Actions for ${request.queueNo}`}
                    aria-haspopup="menu"
                    aria-expanded={menu?.id === request.id}
                    className={`flex h-11.25 w-20.75 cursor-pointer items-center justify-center gap-1.5 rounded-card border bg-white font-display text-base font-bold text-aq-view transition ${
                      menu?.id === request.id ? 'border-aq-view drop-shadow-[0_4px_2px_rgb(0_0_0/0.25)]' : 'border-aq-view-idle hover:border-aq-view'
                    }`}
                  >
                    View
                    <img src={viewChevronIcon} alt="" className={`size-5 transition ${menu?.id === request.id ? 'rotate-180' : ''}`} />
                  </button>
                </span>
              </div>
            );
          })}
          {rows.length === 0 && (
            <p className="py-6 text-center text-lg text-placeholder">
              {emptyMessage ?? (requests.length === 0 ? 'No requests yet.' : 'No requests match.')}
            </p>
          )}
        </div>
      </div>

      {menu && menuRow && (
        <div
          ref={menuRef}
          role="menu"
          aria-label={`Actions for ${menuRow.queueNo}`}
          style={{ top: menu.top, right: menu.right }}
          className="absolute z-30 flex h-25.75 w-58.75 flex-col overflow-hidden rounded-md border border-black bg-white font-display text-xl whitespace-nowrap text-black"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => choose(onOpenDetails, menuRow.id)}
            className="flex h-13 shrink-0 cursor-pointer items-center gap-3 border-b border-aq-unclaimed pl-3.75 hover:bg-aq-menu-hover"
          >
            <img src={docsIcon} alt="" className="size-6.75" />
            Household Details
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={statusOf(menuRow) === 'claimed'}
            onClick={() => choose(onMarkClaimed, menuRow.id)}
            className="flex flex-1 items-center gap-3.5 pl-5 enabled:cursor-pointer enabled:hover:bg-aq-menu-hover disabled:text-black/40"
          >
            <img src={checkGreenIcon} alt="" className="size-8.25" />
            {statusOf(menuRow) === 'claimed' ? 'Claimed' : 'Mark as Claimed'}
          </button>
        </div>
      )}
    </section>
  );
}
