import { useMatch } from 'react-router';
import { useReliefBannerActive, useReliefRequested } from '../../lib/reliefBanner';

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
 * - once the admin turns on the relief goods banner: Register Now (as on …/typhoon-no-registry) until a
 *   resident submits Request Relief Goods, then Now Serving with the line (as on …/typhoon).
 * - otherwise: the weather card.
 * TODO(backend): count requests from the server instead of the submitted flag.
 */
export function useDashboardBanner(paths: DashboardPaths) {
  const afterTyphoon = useMatch(`${paths.dashboardTyphoon}/*`) !== null;
  const noRegistry = useMatch(`${paths.dashboardNoRegistry}/*`) !== null;
  const reliefActive = useReliefBannerActive();
  const hasRequests = useReliefRequested();

  const base = noRegistry ? paths.dashboardNoRegistry : afterTyphoon ? paths.dashboardTyphoon : paths.dashboard;

  let banner: DashboardBanner = 'weather';
  if (noRegistry) banner = 'register';
  else if (afterTyphoon) banner = 'queue';
  else if (reliefActive) banner = hasRequests ? 'queue' : 'register';
  return { base, banner };
}
