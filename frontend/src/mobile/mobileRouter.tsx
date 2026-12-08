import { Navigate, createBrowserRouter } from 'react-router';
import { ROUTES } from '../routes';
import { MobileLayout } from './layouts/MobileLayout';
import { MobilePlaceholderPage } from './pages/MobilePlaceholderPage';

/**
 * Mobile routes use the same paths as the desktop view, so a link or a resize keeps the page.
 * Phase 0 is the shell only: every screen is a placeholder until its Figma frame is built.
 */
export function createMobileRouter() {
  return createBrowserRouter([
    {
      element: <MobileLayout />,
      children: [
        { index: true, element: <Navigate to={ROUTES.dashboard} replace /> },
        { path: `${ROUTES.dashboard}/*`, element: <MobilePlaceholderPage title="Home" /> },
        { path: ROUTES.evacuation, element: <MobilePlaceholderPage title="Evacuation Plans" /> },
        { path: ROUTES.records, element: <MobilePlaceholderPage title="Historical Records" /> },
        { path: ROUTES.trackStatus, element: <MobilePlaceholderPage title="Track Status" /> },
        { path: `${ROUTES.incidentReport}/*`, element: <MobilePlaceholderPage title="New Report" /> },
        { path: `${ROUTES.hotlines}/*`, element: <MobilePlaceholderPage title="Hotlines" /> },
        { path: `${ROUTES.infoCenter}/*`, element: <MobilePlaceholderPage title="Information Center" /> },
        { path: ROUTES.queue, element: <MobilePlaceholderPage title="Queue" /> },
        { path: '*', element: <Navigate to={ROUTES.dashboard} replace /> },
      ],
    },
  ]);
}
