import { useMatch } from 'react-router';
import { HOUSEHOLD_REQUESTS } from '../../data/admin/queue';
import { useReliefBannerActive } from '../../lib/reliefBanner';

export type DashboardBanner = 'weather' | 'queue' | 'register';

interface DashboardPaths {
  dashboard: string;
  dashboardTyphoon: string;
  dashboardNoRegistry: string;
}

/**
 * Which banner a dashboard shows under its stat cards, and the path its overlays open under:
 * - …/typhoon-no-registry: Register Now banner.
 * - …/typhoon: Now Serving.
 * - once the admin turns on the relief goods banner: Register Now while nobody has requested
 *   relief goods yet, then Now Serving (with Up next) once there are requests.
 * - otherwise: the weather card.
 * TODO(backend): count requests from the server instead of the sample request history.
 */
export function useDashboardBanner(paths: DashboardPaths) {
  const afterTyphoon = useMatch(`${paths.dashboardTyphoon}/*`) !== null;
  const noRegistry = useMatch(`${paths.dashboardNoRegistry}/*`) !== null;
  const reliefActive = useReliefBannerActive();

  const base = noRegistry ? paths.dashboardNoRegistry : afterTyphoon ? paths.dashboardTyphoon : paths.dashboard;
  const hasRequests = HOUSEHOLD_REQUESTS.length > 0;

  let banner: DashboardBanner = 'weather';
  if (noRegistry) banner = 'register';
  else if (afterTyphoon) banner = 'queue';
  else if (reliefActive) banner = hasRequests ? 'queue' : 'register';
  return { base, banner };
}
