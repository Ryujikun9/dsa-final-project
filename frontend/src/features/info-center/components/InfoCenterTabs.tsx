import { useMatch } from 'react-router';
import { INFO_TABS } from '../../../data/informationCenter';
import { ROUTES, infoGuidePath } from '../../../routes';
import type { InfoTabKey } from '../../../types/infoCenter';
import { InfoCenterTab } from './InfoCenterTab';
import { useWithBase } from '../../../lib/routeBase';

const tabPath = (key: InfoTabKey) => (key === 'home' ? ROUTES.infoCenter : infoGuidePath(key));

/** Navigation set C: Home plus the six disaster guides. First-aid pages keep Home highlighted. */
export function InfoCenterTabs() {
  const withBase = useWithBase();
  const topic = useMatch(withBase(`${ROUTES.infoCenter}/:topic`))?.params.topic;
  const currentKey = INFO_TABS.find((tab) => tab.key === topic)?.key ?? 'home';

  return (
    <nav aria-label="Information Center" className="flex h-info-tabs border-b border-ink">
      {INFO_TABS.map((tab) => (
        <InfoCenterTab key={tab.key} tab={tab} to={withBase(tabPath(tab.key))} current={tab.key === currentKey} />
      ))}
    </nav>
  );
}
