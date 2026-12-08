import { useEffect, useRef, useState } from 'react';
import calendarIcon from '../../../../assets/admin/queue/calendar-range.svg';
import chevronIcon from '../../../../assets/admin/queue/chevron-down.svg';
import circleCheckIcon from '../../../../assets/admin/queue/circle-check.svg';
import filterIcon from '../../../../assets/admin/queue/filter.svg';
import peopleRoofIcon from '../../../../assets/admin/queue/people-roof.svg';
import timeIcon from '../../../../assets/admin/queue/time.svg';
import viewChevronIcon from '../../../../assets/admin/queue/view-chevron.svg';
import { SearchInput } from '../../../../components/SearchInput';
import { HOUSEHOLD_REQUESTS, REQUEST_COUNTS, type ClaimStatus, type HouseholdRequest } from '../../../../data/admin/queue';
import { DateRangeCalendar, type DateRange } from './DateRangeCalendar';
import { PriorityPill } from './PriorityPill';

type Tab = 'all' | ClaimStatus;

/** Column widths from Figma; the grid lines sit on these edges. */
const COLUMNS = 'grid-cols-[52px_193px_193px_89px_89px_193px_193px_137px_1fr]';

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

const TABS: { id: Tab; label: string; icon?: string; className: string }[] = [
  { id: 'all', label: 'All Requests', className: 'w-26.25' },
  { id: 'unclaimed', label: 'Unclaimed', icon: timeIcon, className: 'w-30.25 pl-5' },
  { id: 'claimed', label: 'Claimed', icon: circleCheckIcon, className: 'w-27.25 pl-5.75' },
];

/** Height of the Actions menu (one 40px item plus padding). */
const MENU_HEIGHT = 50;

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
 * The View dropdown in Actions has one choice, Marked as Claimed, which sets the row to Claimed.
 */
export function HouseholdRequestTable() {
  const [tab, setTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  const [calendarOpen, setCalendarOpen] = useState(false);
  const rangeRef = useRef<HTMLDivElement>(null);
  /** Rows marked as claimed from the Actions menu. */
  const [markedIds, setMarkedIds] = useState<ReadonlySet<number>>(new Set());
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

  const markClaimed = (id: number) => {
    setMarkedIds((current) => new Set(current).add(id));
    setMenu(null);
  };

  const statusOf = (request: HouseholdRequest): ClaimStatus => (markedIds.has(request.id) ? 'claimed' : request.status);
  const newlyClaimed = HOUSEHOLD_REQUESTS.filter((request) => request.status === 'unclaimed' && markedIds.has(request.id)).length;
  const counts: Record<Tab, number> = {
    all: REQUEST_COUNTS.all,
    unclaimed: REQUEST_COUNTS.unclaimed - newlyClaimed,
    claimed: REQUEST_COUNTS.claimed + newlyClaimed,
  };
  const menuRow = menu ? HOUSEHOLD_REQUESTS.find((request) => request.id === menu.id) : undefined;
  const handleFilter = () => {
    // TODO(unconnected): the filter icon has no design or action yet.
  };

  const rows = HOUSEHOLD_REQUESTS.map((request) => ({ ...request, status: statusOf(request) })).filter((request) =>
    matches(request, tab, query, range),
  );

  return (
    <section ref={tableRef} className="relative h-121.5 w-315.5 border border-aq-table-border bg-white">
      <img src={peopleRoofIcon} alt="" className="absolute top-3 left-5.25 size-6.75" />
      <h2 className="absolute top-3.75 left-14.25 font-display text-xl font-bold text-black">Household Request History</h2>

      <div role="tablist" aria-label="Claim status" className="absolute top-13.75 left-6.25 flex gap-2.5">
        {TABS.map((item) => {
          const active = item.id === tab;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`relative flex h-13.5 cursor-pointer flex-col items-center justify-center rounded-tile font-display text-xs leading-tight transition ${item.className} ${
                active ? 'bg-aq-tab-active text-white' : 'bg-aq-tab text-black hover:bg-aq-overview-border'
              }`}
            >
              {item.icon && (
                <img
                  src={item.icon}
                  alt=""
                  className={`absolute top-1/2 left-3 size-6 -translate-y-1/2 ${active ? 'brightness-0 invert' : ''}`}
                />
              )}
              <span>{item.label}</span>
              <span>({counts[item.id]})</span>
            </button>
          );
        })}
      </div>

      <div className="absolute top-12.75 left-152.25">
        <SearchInput variant="table" label="Search for Reference No." placeholder="Search for Reference No." onSearch={setQuery} />
      </div>

      <div ref={rangeRef} className="absolute top-12.75 left-238.5 z-20">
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
            <DateRangeCalendar range={range} onChange={setRange} initialMonth={range.start ?? '2026-12-01'} />
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={handleFilter}
        aria-label="Filter"
        className="absolute top-16 left-301 flex size-8.5 cursor-pointer items-center justify-center rounded-tile hover:bg-surface"
      >
        <img src={filterIcon} alt="" className="size-5.75" />
      </button>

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
          {rows.map((request) => {
            const [day, time] = submittedLines(request.submittedAt);
            return (
              <div role="row" key={request.id} className={`grid h-17.5 shrink-0 border-b border-aq-grid text-black ${COLUMNS}`}>
                <span role="cell" className="flex items-center justify-center text-xl">{request.id}</span>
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
                    className="flex h-10.75 w-20.75 cursor-pointer items-center justify-center gap-1.5 rounded-card border border-aq-view bg-white font-display text-base font-bold text-aq-view transition hover:bg-aq-tab"
                  >
                    View
                    <img src={viewChevronIcon} alt="" className="size-5" />
                  </button>
                </span>
              </div>
            );
          })}
          {rows.length === 0 && <p className="py-6 text-center text-lg text-placeholder">No requests match.</p>}
        </div>
      </div>

      {menu && menuRow && (
        <div
          ref={menuRef}
          role="menu"
          aria-label={`Actions for ${menuRow.queueNo}`}
          style={{ top: menu.top, right: menu.right }}
          className="absolute z-30 overflow-hidden whitespace-nowrap rounded-card border border-aq-grid bg-white py-1 font-display shadow-raised"
        >
          {statusOf(menuRow) === 'claimed' ? (
            <span role="menuitem" aria-disabled className="flex h-10 items-center gap-2 px-3.5 text-base text-aq-claimed-ink">
              <img src={circleCheckIcon} alt="" className="size-5" />
              Marked as Claimed
            </span>
          ) : (
            <button
              type="button"
              role="menuitem"
              onClick={() => markClaimed(menuRow.id)}
              className="flex h-10 w-full cursor-pointer items-center gap-2 px-3.5 text-left text-base text-black hover:bg-aq-tab"
            >
              <img src={circleCheckIcon} alt="" className="size-5" />
              Marked as Claimed
            </button>
          )}
        </div>
      )}
    </section>
  );
}
