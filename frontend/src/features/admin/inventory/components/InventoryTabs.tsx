import { NavLink } from 'react-router';
import { INVENTORY_TABS } from '../../../../data/admin/inventory';

/**
 * Inventory section tabs (Figma: Category). Each tab is a page link; the active
 * one gets a navy underline on the bar's bottom rule.
 */
export function InventoryTabs() {
  return (
    <nav aria-label="Inventory" className="flex h-34.75 items-center gap-17.5 border-b border-navy/60 pl-9.75">
      {INVENTORY_TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            [
              'relative flex h-full items-center gap-1.5 font-tab text-kpi-value text-navy',
              'after:absolute after:right-0 after:-bottom-px after:left-7 after:h-0.5',
              isActive ? 'after:bg-navy' : 'after:bg-transparent hover:opacity-80',
            ].join(' ')
          }
        >
          <img src={tab.icon} alt="" className="size-14.25 shrink-0" />
          <span className="pt-1.5">{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
