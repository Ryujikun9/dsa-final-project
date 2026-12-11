import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, matchPath, useLocation } from 'react-router';
import logo from '../assets/sidebar/logo.png';
import chevronDown from '../mobile/assets/chevron-down.svg';
import userCircle from '../assets/topnav/user-circle.svg';
import { INCIDENT_REPORT_MENU, INFO_CENTER_MENU, TOP_NAV_LINKS, type TopNavLink } from '../data/navigation';
import { ADMIN_ROUTES, ROUTES } from '../routes';

const LINK =
  'rounded-sm text-label leading-5 font-medium whitespace-nowrap text-white transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';

interface NavMenuProps {
  label: string;
  items: readonly TopNavLink[];
  /** Underlines the trigger when the current page belongs to this menu. */
  activePath: string | readonly string[];
  /** Which item is highlighted; defaults to an exact route match. */
  isItemActive?: (item: TopNavLink, pathname: string) => boolean;
}

/** Top nav item with a chevron that drops down a menu on hover, click or keyboard. */
function NavMenu({ label, items, activePath, isItemActive }: NavMenuProps) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const paths = typeof activePath === 'string' ? [activePath] : activePath;
  const isActive = paths.some((path) => matchPath({ path, end: false }, pathname));

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`${LINK} flex cursor-pointer items-center gap-1 ${isActive ? 'underline underline-offset-8' : ''}`}
      >
        {label}
        <img src={chevronDown} alt="" className={`-my-2 size-6 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        // pt-3 instead of a margin keeps the hover area unbroken between the trigger and the menu.
        <div className="absolute top-full left-0 z-50 pt-3">
          <ul
            role="menu"
            className="min-w-56 overflow-hidden rounded-card border border-catalog-border bg-white py-1 shadow-raised"
          >
            {items.map((item) => {
              const active = isItemActive
                ? isItemActive(item, pathname)
                : matchPath({ path: item.to, end: false }, pathname) !== null;
              return (
                <li key={item.to} role="none">
                  <NavLink
                    role="menuitem"
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className={`block px-4 py-2.5 text-label font-medium text-navy hover:bg-surface ${active ? 'bg-surface font-semibold' : ''}`}
                  >
                    {item.label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

/** New Report covers every form step; Track Status only its own page. */
function isIncidentItemActive(item: TopNavLink, pathname: string): boolean {
  const onTrack = matchPath({ path: ROUTES.trackStatus, end: false }, pathname) !== null;
  return item.to === ROUTES.trackStatus ? onTrack : !onTrack && matchPath({ path: ROUTES.incidentReport, end: false }, pathname) !== null;
}

/** Overview covers the dashboard and its first-aid pop-ups; each guide only its own page. */
function isInfoItemActive(item: TopNavLink, pathname: string): boolean {
  if (item.to !== ROUTES.infoCenter) return matchPath({ path: item.to, end: false }, pathname) !== null;
  return (
    matchPath(ROUTES.infoCenter, pathname) !== null ||
    matchPath({ path: `${ROUTES.infoCenter}/first-aid`, end: false }, pathname) !== null
  );
}

/** Global top navigation bar (Figma: navy bar at the top of every Desktop frame, e.g. 2066:18635). */
export function TopNav() {
  return (
    <header className="relative z-40 flex h-top-nav shrink-0 items-center justify-between bg-navy px-8">
      <nav aria-label="Main" className="flex items-center gap-10">
        <Link to="/" className="flex items-center" aria-label="SINAG home">
          <img src={logo} alt="" className="size-8.75 object-cover" />
          <span className="font-brand text-2xl leading-normal text-white">SINAG</span>
        </Link>
        <ul className="flex items-center gap-8">
          {TOP_NAV_LINKS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) => `${LINK} ${isActive ? 'underline underline-offset-8' : ''}`}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
          <li>
            <NavMenu
              label="Incident Report"
              items={INCIDENT_REPORT_MENU}
              activePath={ROUTES.incidentReport}
              isItemActive={isIncidentItemActive}
            />
          </li>
          <li>
            <NavMenu
              label="Information Center"
              items={INFO_CENTER_MENU}
              activePath={ROUTES.infoCenter}
              isItemActive={isInfoItemActive}
            />
          </li>
        </ul>
      </nav>
      {/* Not in Figma as a link: the account icon is the way into the admin view (it still asks for the admin sign-in). */}
      <Link to={ADMIN_ROUTES.dashboard} aria-label="Admin" className="rounded-full hover:opacity-80">
        <img src={userCircle} alt="" className="size-8" />
      </Link>
    </header>
  );
}
