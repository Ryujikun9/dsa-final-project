import { useEffect, useState } from 'react';
import logo from '../assets/sidebar/logo.png';
import { NAV_ITEMS, type NavItem } from '../data/navigation';
import { SidebarItem } from './SidebarItem';

/**
 * Global sidebar (Figma: Sidebar, Size=Collapsed | Expanded).
 * Starts collapsed to icons. Hovering (or clicking an icon) expands it; moving the
 * pointer away, clicking outside, pressing Escape or choosing a destination collapses it.
 * Nav items only navigate while expanded (flow doc, section G).
 */
interface SidebarProps {
  /** Nav items in Figma order. Defaults to the public items; AdminSidebar passes the admin ones. */
  items?: readonly NavItem[];
}

export function Sidebar({ items = NAV_ITEMS }: SidebarProps) {
  const [expanded, setExpanded] = useState(false);
  const collapse = () => setExpanded(false);
  const expand = () => setExpanded(true);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  return (
    <>
      {expanded && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={collapse}
          className="absolute inset-0 z-30 cursor-default bg-transparent"
        />
      )}
      <nav
        aria-label="Main"
        onMouseEnter={expand}
        onMouseLeave={collapse}
        className={[
          'absolute inset-y-0 left-0 z-40 flex flex-col overflow-hidden bg-navy transition-[width] duration-200',
          expanded ? 'w-sidebar-expanded px-6' : 'w-sidebar px-5',
        ].join(' ')}
      >
        <div className="flex h-34 shrink-0 items-center gap-4 border-b border-card">
          {/* max-w-none: the 87px logo is wider than the collapsed rail's 71px content box and must not shrink. */}
          <img src={logo} alt="SINAG" className={`size-logo max-w-none shrink-0 ${expanded ? '-ml-2.5' : '-ml-1.5'}`} />
          {expanded && <span className="font-brand text-brand leading-none text-white">SINAG</span>}
        </div>

        {/* Eight items (admin) only fit the 1024px design height with a smaller gap than the public seven. */}
        <ul className={`mt-14 flex flex-col ${items.length > 7 ? 'gap-8' : 'gap-nav-gap'}`}>
          {items.map((item) => (
            <li key={item.to}>
              <SidebarItem item={item} expanded={expanded} onExpand={expand} onNavigate={collapse} />
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
