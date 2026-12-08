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
import { MobileQueuePage } from './features/queue/MobileQueuePage';
import { MobileFirstAidRoute } from './features/info-center/MobileFirstAidRoute';
import { MobileInfoCenterHome } from './features/info-center/MobileInfoCenterHome';
import { MobileInfoCenterLayout } from './features/info-center/MobileInfoCenterLayout';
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
        {
          path: ROUTES.infoCenter,
          element: <MobileInfoCenterLayout />,
          children: [
            {
              // The home page stays rendered under each first-aid popup.
              element: <MobileInfoCenterHome />,
              children: [{ index: true }, { path: 'first-aid/:aid', element: <MobileFirstAidRoute /> }],
            },
            // TODO(mobile): the disaster guides get their own mobile frames in a later phase.
            { path: ':topic', element: <MobilePlaceholderPage title="Disaster Guide" /> },
          ],
        },
        { path: ROUTES.queue, element: <MobileQueuePage /> },
        { path: '*', element: <Navigate to={ROUTES.dashboard} replace /> },
      ],
    },
  ]);
}
