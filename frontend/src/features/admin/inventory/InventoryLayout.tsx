import { Outlet } from 'react-router';

/** Shared frame of every Inventory page: a white canvas under the admin top bar. */
export function InventoryLayout() {
  return (
    <div className="min-h-full bg-white">
      <Outlet />
    </div>
  );
}
