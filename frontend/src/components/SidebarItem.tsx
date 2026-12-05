import { NavLink, matchPath, useLocation } from 'react-router';
import type { NavItem } from '../data/navigation';

interface SidebarItemProps {
  item: NavItem;
  expanded: boolean;
  /** Collapsed icons only expand the sidebar (flow doc, section G). */
  onExpand: () => void;
  onNavigate: () => void;
}

const BASE =
  'flex h-nav-item shrink-0 items-center rounded-nav text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

export function SidebarItem({ item, expanded, onExpand, onNavigate }: SidebarItemProps) {
  const { pathname } = useLocation();
  const isActive = matchPath({ path: item.to, end: false }, pathname) !== null;
  const state = isActive ? 'bg-nav-active' : 'hover:bg-nav-hover';
  const icon = (
    <span className="flex size-nav-item shrink-0 items-center">
      <img src={item.icon} alt="" className={item.iconClass} />
    </span>
  );

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={onExpand}
        aria-label={item.label}
        aria-current={isActive ? 'page' : undefined}
        className={`${BASE} ${state} w-nav-item cursor-pointer`}
      >
        {icon}
      </button>
    );
  }

  return (
    <NavLink to={item.to} onClick={onNavigate} className={`${BASE} ${state} w-full`}>
      {icon}
      <span className="font-display text-nav font-bold whitespace-nowrap">{item.label}</span>
    </NavLink>
  );
}
