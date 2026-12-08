import { useMatch } from 'react-router';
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
 * - …/typhoon, or any dashboard once the admin turns on the relief goods banner: Now Serving.
 * - otherwise: the weather card.
 */
export function useDashboardBanner(paths: DashboardPaths) {
  const afterTyphoon = useMatch(`${paths.dashboardTyphoon}/*`) !== null;
  const noRegistry = useMatch(`${paths.dashboardNoRegistry}/*`) !== null;
  const reliefActive = useReliefBannerActive();

  const base = noRegistry ? paths.dashboardNoRegistry : afterTyphoon ? paths.dashboardTyphoon : paths.dashboard;
  const banner: DashboardBanner = noRegistry ? 'register' : afterTyphoon || reliefActive ? 'queue' : 'weather';
  return { base, banner };
}
