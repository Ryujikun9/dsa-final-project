import { router } from './router';
import { SyncedRouterProvider } from './components/SyncedRouterProvider';
import { MobileApp } from './mobile/MobileApp';
import { useIsMobile } from './mobile/useIsMobile';

/** Below 768px wide the mobile view is shown; at 768px and wider, the desktop view. */
export function App() {
  const isMobile = useIsMobile();

  return isMobile ? <MobileApp /> : <SyncedRouterProvider router={router} />;
}
