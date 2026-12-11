import { Navigate, useParams } from 'react-router';
import { INFO_TABS } from '../../data/informationCenter';
import { ROUTES } from '../../routes';
import { useApi } from '../../lib/useApi';
import { INFO_CENTER_API } from '../../services/infoCenterApi';
import type { DisasterGuide } from '../../types/infoCenter';
import { DisasterGuidePage } from './DisasterGuidePage';
import { LoadStatus } from './components/LoadStatus';
import { useWithBase } from '../../lib/routeBase';

/** /information-center/:topic — Typhoon, Volcanic, Landslide, Flood, Earthquake or Fire. */
export function InfoGuideRoute() {
  const { topic = '' } = useParams();
  const withBase = useWithBase();
  const isTopic = INFO_TABS.some((tab) => tab.key !== 'home' && tab.key === topic);
  const { data: guide, error } = useApi<DisasterGuide>(INFO_CENTER_API.guide(topic));
  if (!isTopic) return <Navigate to={withBase(ROUTES.infoCenter)} replace />;

  if (!guide) {
    return (
      <div className="px-25.5 pt-15.75">
        <div className="flex h-guide-h items-center justify-center rounded-sheet bg-white shadow-raised">
          <LoadStatus what="this guide" error={error} />
        </div>
      </div>
    );
  }

  // key resets the phase to BEFORE when switching guides.
  return <DisasterGuidePage key={guide.topic} guide={guide} />;
}
