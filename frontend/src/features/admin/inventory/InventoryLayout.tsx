import { Outlet } from 'react-router';
import { InventoryTabs } from './components/InventoryTabs';

/** Shared frame of every Inventory page: white canvas, the tab bar, then the tab's page. */
export function InventoryLayout() {
  return (
    <div className="min-h-full bg-white">
      <InventoryTabs />
      <Outlet />
    </div>
  );
}
