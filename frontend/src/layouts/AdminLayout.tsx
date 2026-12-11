import { Outlet, matchPath, useLocation } from 'react-router';
import { AdminSidebar } from '../components/AdminSidebar';
import { RouteBaseContext } from '../lib/routeBase';
import { ADMIN_ROUTES } from '../routes';
import { useFitScale } from './useFitScale';

/**
 * Admin shell: the admin sidebar plus the routed /admin screen.
 * Same fit-to-window scaling as AppLayout: drawn at the Figma frame size and scaled
 * with CSS zoom, with the canvas widened to the window's aspect ratio.
 */
export function AdminLayout() {
  const scale = useFitScale();
  // The Inventory pages draw their own top bar (Figma 2370:7471) in place of the sidebar.
  const topBar = matchPath({ path: ADMIN_ROUTES.inventory, end: false }, useLocation().pathname) !== null;

  return (
    <div className="h-dvh w-dvw overflow-hidden bg-surface">
      <div
        className="relative overflow-hidden"
        style={{ zoom: scale, width: `calc(100dvw / ${scale})`, height: `calc(100dvh / ${scale})` }}
      >
        {!topBar && <AdminSidebar />}
        {/* isolate keeps page layers below the sidebar. */}
        <main className={`absolute inset-y-0 right-0 isolate overflow-auto ${topBar ? 'left-0' : 'left-sidebar'}`}>
          {/* Shared public pages build their links under /admin while shown here. */}
          <RouteBaseContext value={ADMIN_ROUTES.root}>
            <Outlet />
          </RouteBaseContext>
        </main>
      </div>
    </div>
  );
}
