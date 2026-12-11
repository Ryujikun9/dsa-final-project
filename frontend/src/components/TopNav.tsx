import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, matchPath, useLocation } from 'react-router';
import logo from '../assets/sidebar/logo.png';
import chevronDown from '../mobile/assets/chevron-down.svg';
import userCircle from '../assets/topnav/user-circle.svg';
import { INFO_CENTER_MENU, TOP_NAV_LINKS } from '../data/navigation';
import { ADMIN_ROUTES } from '../routes';

const LINK =
  'rounded-sm text-label leading-5 font-medium whitespace-nowrap text-white transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';

/** "Information Center ⌄": opens a small menu with the Information Center screens. */
function InfoCenterMenu() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const isActive = INFO_CENTER_MENU.some((item) => matchPath({ path: item.to, end: false }, pathname));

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
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`${LINK} flex cursor-pointer items-center gap-1 ${isActive ? 'underline underline-offset-8' : ''}`}
      >
        Information Center
        <img src={chevronDown} alt="" className={`-my-2 size-6 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul
          role="menu"
          className="absolute top-full left-0 z-50 mt-3 min-w-56 overflow-hidden rounded-card border border-catalog-border bg-white py-1 shadow-raised"
        >
          {INFO_CENTER_MENU.map((item) => (
            <li key={item.to} role="none">
              <NavLink
                role="menuitem"
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive: active }) =>
                  `block px-4 py-2.5 text-label font-medium text-navy hover:bg-surface ${active ? 'bg-surface font-semibold' : ''}`
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </div>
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
            <InfoCenterMenu />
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
