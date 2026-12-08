import { Navigate, createBrowserRouter } from 'react-router';
import { ROUTES, hotlinesPath } from '../routes';
import { MobileLayout } from './layouts/MobileLayout';
import { MobileDashboardPage } from './features/dashboard/MobileDashboardPage';
import { MobileEvacuationPage } from './features/evacuation/MobileEvacuationPage';
import { MobileHotlinesPage } from './features/hotlines/MobileHotlinesPage';
import { MobileIncidentReportLayout } from './features/incident-report/MobileIncidentReportLayout';
import { MobileReportStepRoute } from './features/incident-report/MobileReportStepRoute';
import { MobileTrackStatusPage } from './features/incident-report/track/MobileTrackStatusPage';
import { MobileRecordsPage } from './features/records/MobileRecordsPage';
import { MobilePlaceholderPage } from './pages/MobilePlaceholderPage';

/**
 * Mobile routes use the same paths as the desktop view, so a link or a resize keeps the page.
 * Screens without a mobile Figma frame yet show a placeholder.
 */
export function createMobileRouter() {
  return createBrowserRouter([
    {
      element: <MobileLayout />,
      children: [
        { index: true, element: <Navigate to={ROUTES.dashboard} replace /> },
        { path: `${ROUTES.dashboard}/*`, element: <MobileDashboardPage /> },
        { path: ROUTES.evacuation, element: <MobileEvacuationPage /> },
        { path: ROUTES.records, element: <MobileRecordsPage /> },
        {
          path: ROUTES.incidentReport,
          element: <MobileIncidentReportLayout />,
          children: [
            { index: true, element: <Navigate to="1" replace /> },
            { path: 'track-status', element: <MobileTrackStatusPage /> },
            { path: ':step', element: <MobileReportStepRoute /> },
          ],
        },
        { path: ROUTES.hotlines, element: <Navigate to={hotlinesPath('police')} replace /> },
        { path: `${ROUTES.hotlines}/:agency`, element: <MobileHotlinesPage /> },
        { path: `${ROUTES.infoCenter}/*`, element: <MobilePlaceholderPage title="Information Center" /> },
        { path: ROUTES.queue, element: <MobilePlaceholderPage title="Queue" /> },
        { path: '*', element: <Navigate to={ROUTES.dashboard} replace /> },
      ],
    },
  ]);
}
