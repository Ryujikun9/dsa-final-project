import { Outlet } from 'react-router';
import { Sidebar } from '../components/Sidebar';
import { useFitScale } from './useFitScale';

/**
 * Shared shell: the global sidebar plus the routed screen.
 * The whole app is drawn at the Figma frame size and scaled with CSS zoom to fit the
 * window. The canvas is widened to the window's aspect ratio, so wide screens use the
 * extra width instead of showing empty bars.
 */
export function AppLayout() {
  const scale = useFitScale();

  return (
    <div className="h-dvh w-dvw overflow-hidden bg-surface">
      <div
        className="relative overflow-hidden"
        style={{ zoom: scale, width: `calc(100dvw / ${scale})`, height: `calc(100dvh / ${scale})` }}
      >
        <Sidebar />
        {/* isolate keeps page layers (map panes, overlays) below the sidebar. */}
        <main className="absolute inset-y-0 right-0 left-sidebar isolate overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
