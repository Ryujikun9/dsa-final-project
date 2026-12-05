import { Navigate, type RouteObject } from 'react-router';
import { AdminLayout } from '../../layouts/AdminLayout';
import { ADMIN_ROUTES, hotlinesPath } from '../../routes';
import { EvacuationPage } from '../evacuation/EvacuationPage';
import { HotlinesPage } from '../hotlines/HotlinesPage';
import { IncidentReportLayout } from '../incident-report/IncidentReportLayout';
import { ReportStepRoute } from '../incident-report/ReportStepRoute';
import { TrackStatusPage } from '../incident-report/TrackStatusPage';
import { FirstAidRoute } from '../info-center/FirstAidRoute';
import { InfoCenterDashboard } from '../info-center/InfoCenterDashboard';
import { InfoCenterLayout } from '../info-center/InfoCenterLayout';
import { InfoGuideRoute } from '../info-center/InfoGuideRoute';
import { QueuePage } from '../queue/QueuePage';
import { RecordsPage } from '../records/RecordsPage';
import { AdminDashboardPage } from './dashboard/AdminDashboardPage';
import { InventoryLayout } from './inventory/InventoryLayout';
import { InventoryDashboardPage } from './inventory/InventoryDashboardPage';
import { InventoryBundlesPage } from './inventory/InventoryBundlesPage';
import { InventoryItemsPage } from './inventory/InventoryItemsPage';
import { InventoryLogPage } from './inventory/InventoryLogPage';

/** Every admin screen, under /admin with the admin layout. */
export const adminRoutes: RouteObject = {
  path: ADMIN_ROUTES.root,
  element: <AdminLayout />,
  children: [
    { index: true, element: <Navigate to={ADMIN_ROUTES.dashboard} replace /> },
    // One route for every admin dashboard view so the page stays mounted under its overlays.
    { path: `${ADMIN_ROUTES.dashboard}/*`, element: <AdminDashboardPage /> },
    // Same content as the public screens (Kath, Phase 5): the public pages, shown in the admin layout.
    // AdminLayout's route base keeps their links under /admin.
    { path: ADMIN_ROUTES.evacuation, element: <EvacuationPage /> },
    { path: ADMIN_ROUTES.records, element: <RecordsPage /> },
    { path: ADMIN_ROUTES.queue, element: <QueuePage /> },
    {
      path: ADMIN_ROUTES.incidentReport,
      element: <IncidentReportLayout />,
      children: [
        { index: true, element: <Navigate to="1" replace /> },
        { path: 'track-status', element: <TrackStatusPage /> },
        { path: ':step', element: <ReportStepRoute /> },
      ],
    },
    { path: ADMIN_ROUTES.hotlines, element: <Navigate to={`${ADMIN_ROUTES.root}${hotlinesPath('police')}`} replace /> },
    { path: `${ADMIN_ROUTES.hotlines}/:agency`, element: <HotlinesPage /> },
    {
      path: ADMIN_ROUTES.infoCenter,
      element: <InfoCenterLayout />,
      children: [
        {
          element: <InfoCenterDashboard />,
          children: [{ index: true }, { path: 'first-aid/:aid', element: <FirstAidRoute /> }],
        },
        { path: ':topic', element: <InfoGuideRoute /> },
      ],
    },
    {
      path: ADMIN_ROUTES.inventory,
      element: <InventoryLayout />,
      children: [
        { index: true, element: <Navigate to={ADMIN_ROUTES.inventoryDashboard} replace /> },
        { path: ADMIN_ROUTES.inventoryDashboard, element: <InventoryDashboardPage /> },
        { path: ADMIN_ROUTES.inventoryItems, element: <InventoryItemsPage /> },
        { path: ADMIN_ROUTES.inventoryBundles, element: <InventoryBundlesPage /> },
        { path: ADMIN_ROUTES.inventoryLog, element: <InventoryLogPage /> },
        { path: '*', element: <Navigate to={ADMIN_ROUTES.inventoryDashboard} replace /> },
      ],
    },
    { path: '*', element: <Navigate to={ADMIN_ROUTES.dashboard} replace /> },
  ],
};
