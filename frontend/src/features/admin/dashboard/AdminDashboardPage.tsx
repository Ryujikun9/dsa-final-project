import { useCallback } from 'react';
import { useMatch, useNavigate } from 'react-router';
import { DemographicCards } from '../../dashboard/components/DemographicCards';
import { QueueBanner } from '../../dashboard/components/QueueBanner';
import { WeatherCard } from '../../dashboard/components/WeatherCard';
import { DemographicsModal } from '../../dashboard/components/demographics/DemographicsModal';
import { WeatherDetailsModal } from '../../dashboard/components/weather/WeatherDetailsModal';
import { INVENTORY_STATS } from '../../../data/admin/dashboard';
import { QUEUE_STATUS } from '../../../data/queue';
import { ADMIN_ROUTES, dashboardOverlayPath } from '../../../routes';
import { AdminIncidentsPanel } from './components/AdminIncidentsPanel';
import { InventoryStatCard } from './components/InventoryStatCard';
import { StockDistributionPanel } from './components/StockDistributionPanel';

/**
 * Both admin dashboards share this page, like the public dashboards:
 * - /admin/dashboard: Admin Dashboard - During Typhoon (895:17480) with the weather card.
 * - /admin/dashboard/typhoon: Admin Dashboard - After Typhoon (895:21713), Now Serving banner instead.
 * Overlays reuse the public panels unchanged:
 * - …/demographics?view=…: demographics panel (983:9238).
 * - /admin/dashboard/during-typhoon: weather details panel (895:21963).
 * Adds inventory stats, detailed incidents and stock distribution in place of
 * hotlines, map and evacuation.
 */
export function AdminDashboardPage() {
  const navigate = useNavigate();
  const afterTyphoon = useMatch(`${ADMIN_ROUTES.dashboardTyphoon}/*`) !== null;
  const base = afterTyphoon ? ADMIN_ROUTES.dashboardTyphoon : ADMIN_ROUTES.dashboard;
  const duringTyphoon = useMatch(ADMIN_ROUTES.dashboardDuringTyphoon) !== null;
  const demographicsOpen = useMatch(dashboardOverlayPath(base, 'demographics')) !== null;
  const exitToDashboard = useCallback(() => navigate(base), [navigate, base]);

  return (
    <>
      <div className="isolate flex flex-col gap-5 px-page-x pt-9.25 pb-4.5">
        <DemographicCards base={base} />
        {afterTyphoon ? (
          // No admin Queue frame yet, so the arrow stays unconnected.
          <QueueBanner status={QUEUE_STATUS} queueTo={ADMIN_ROUTES.queue} />
        ) : (
          <WeatherCard weatherTo={ADMIN_ROUTES.dashboardDuringTyphoon} heightClass="h-weather" />
        )}
        <div className="grid grid-cols-4 gap-5.5">
          {INVENTORY_STATS.map((stat) => (
            <InventoryStatCard key={stat.key} stat={stat} />
          ))}
        </div>
        <div className="grid h-123.25 grid-cols-[443fr_777fr] gap-5.75">
          <AdminIncidentsPanel />
          <StockDistributionPanel />
        </div>
      </div>
      {duringTyphoon && <WeatherDetailsModal onExit={exitToDashboard} />}
      {demographicsOpen && <DemographicsModal onExit={exitToDashboard} editable />}
    </>
  );
}
