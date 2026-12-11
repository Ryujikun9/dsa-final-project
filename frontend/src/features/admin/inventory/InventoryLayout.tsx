import { Outlet } from 'react-router';
import { InventoryTopNav } from './components/InventoryTopNav';

/** Shared frame of every Inventory page: the admin top bar with its Inventory menu, then the page. */
export function InventoryLayout() {
  return (
    <div className="flex min-h-full flex-col bg-white">
      <InventoryTopNav />
      <Outlet />
    </div>
  );
}
