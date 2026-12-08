import { router } from './router';
import { ADMIN_ROUTES } from './routes';
import { SyncedRouterProvider } from './components/SyncedRouterProvider';
import { MobileApp } from './mobile/MobileApp';
import { useIsMobile } from './mobile/useIsMobile';

/** Below 768px wide the mobile view is shown; at 768px and wider, the desktop view. */
export function App() {
  const isMobile = useIsMobile();
  // The admin view has no mobile screens yet, so /admin keeps the desktop view on phones.
  const showMobile = isMobile && !window.location.pathname.startsWith(ADMIN_ROUTES.root);

  return showMobile ? <MobileApp /> : <SyncedRouterProvider router={router} />;
}
