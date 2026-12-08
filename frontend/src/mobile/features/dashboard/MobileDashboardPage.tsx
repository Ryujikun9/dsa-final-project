import { useMatch } from 'react-router';
import { QUEUE_STATUS } from '../../../data/queue';
import { ROUTES } from '../../../routes';
import { MobileBarangayMapCard } from './components/MobileBarangayMapCard';
import { MobileEvacuationCard } from './components/MobileEvacuationCard';
import { MobileHotlinesCard } from './components/MobileHotlinesCard';
import { MobileIncidentsCard } from './components/MobileIncidentsCard';
import { MobileQueueCard } from './components/MobileQueueCard';
import { MobileStatCards } from './components/MobileStatCards';
import { MobileWeatherCarousel } from './components/MobileWeatherCarousel';
import { SubmitIncidentFab } from './components/SubmitIncidentFab';

/**
 * Mobile Home, both dashboards on one page like desktop:
 * - /dashboard: Android - Home (Figma 1710:14842) with the weather card.
 * - /dashboard/typhoon: Android - Home – After Typhoon (Figma 1736:15231), Now Serving card instead.
 * Demographics, weather details and the big map keep the desktop paths; their mobile
 * screens come with their own Figma frames.
 */
export function MobileDashboardPage() {
  const afterTyphoon = useMatch(`${ROUTES.dashboardTyphoon}/*`) !== null;
  const base = afterTyphoon ? ROUTES.dashboardTyphoon : ROUTES.dashboard;

  return (
    <div className="flex flex-col gap-4 px-4 pt-4 pb-24">
      <MobileStatCards base={base} />
      {afterTyphoon ? (
        <MobileQueueCard status={QUEUE_STATUS} />
      ) : (
        <MobileWeatherCarousel weatherTo={ROUTES.dashboardDuringTyphoon} />
      )}
      <MobileHotlinesCard />
      <MobileEvacuationCard />
      <MobileBarangayMapCard base={base} />
      <MobileIncidentsCard />
      <SubmitIncidentFab />
    </div>
  );
}
