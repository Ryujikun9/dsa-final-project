import { Outlet } from 'react-router';
import { InventoryTopNav } from './components/InventoryTopNav';
import { ToastProvider } from './toast/ToastProvider';

/** Shared frame of every Inventory page: the admin top bar with its Inventory menu, then the page. */
export function InventoryLayout() {
  return (
    <div className="flex min-h-full flex-col bg-white">
      <InventoryTopNav />
      <ToastProvider>
        <Outlet />
      </ToastProvider>
    </div>
  );
}
