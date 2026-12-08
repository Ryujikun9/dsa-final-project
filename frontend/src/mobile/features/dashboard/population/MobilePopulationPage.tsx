import { useSearchParams } from 'react-router';
import {
  DEMOGRAPHIC_VIEWS,
  POPULATION_AS_OF,
  PRIORITY_RESIDENTS,
  TOTAL_RESIDENTS,
  countFor,
  isDemographicKey,
  shareOfResidents,
} from '../../../../data/demographics';
import { DEMOGRAPHIC_APPEARANCE } from '../../../../features/dashboard/demographicAppearance';
import type { DemographicKey } from '../../../../types/dashboard';
import { BackButton } from '../../../components/BackButton';
import { useScrollToTop } from '../../../useScrollToTop';
import { MobilePopulationDonut } from './MobilePopulationDonut';
import { MobilePopulationTab } from './MobilePopulationTab';
import { MobileStatTile } from './MobileStatTile';

interface MobilePopulationPageProps {
  onBack: () => void;
}

const format = (value: number) => value.toLocaleString('en-US');

/**
 * Demographics (Figma Population 1733:10784), opened from a dashboard card. The selected
 * group lives in ?view= like on desktop; the numbers follow the same rules as the desktop panel.
 */
export function MobilePopulationPage({ onBack }: MobilePopulationPageProps) {
  useScrollToTop();
  const [params, setParams] = useSearchParams();
  const raw = params.get('view');
  const activeKey: DemographicKey = isDemographicKey(raw) ? raw : 'population';
  const view = DEMOGRAPHIC_VIEWS.find((item) => item.key === activeKey) ?? DEMOGRAPHIC_VIEWS[0];
  const select = (key: DemographicKey) => setParams({ view: key }, { replace: true });

  const overview = view.key === 'population';
  const count = overview ? PRIORITY_RESIDENTS : countFor(view.key);
  const bg = DEMOGRAPHIC_APPEARANCE[view.key].bg;

  return (
    <div className="flex flex-1 flex-col bg-mobile-page px-2 pt-4 pb-8">
      <div className="flex items-center gap-3.5 px-2">
        <BackButton onClick={onBack} tone="dark" />
        <h1 className="font-display text-xl text-navy uppercase">{view.tabLabel}</h1>
      </div>

      <section className="mt-3.5 flex flex-col rounded-sheet bg-card px-3.5 pt-4 pb-6 shadow-raised">
        <div role="tablist" aria-label="Demographic group" className="grid grid-cols-2 gap-x-4 gap-y-1.75">
          {DEMOGRAPHIC_VIEWS.map((item) => (
            <MobilePopulationTab key={item.key} view={item} active={item.key === activeKey} onSelect={() => select(item.key)} />
          ))}
        </div>

        <div role="tabpanel" className="flex flex-col">
          <div className="mt-6">
            <MobilePopulationDonut focus={view.key} centerLabel={view.centerLabel} />
          </div>
          <div className="mt-4 flex gap-1.5">
            <MobileStatTile
              bg={bg}
              title={overview ? 'Priority sectors' : 'Share of population'}
              value={`${shareOfResidents(count)}%`}
              caption={overview ? `${format(count)} residents` : 'of all residents'}
            />
            <MobileStatTile bg={bg} large title={overview ? 'Total residents' : 'Total count'} value={format(overview ? TOTAL_RESIDENTS : count)} />
          </div>
          <p className="mt-5 text-center text-xs">Share of the barangay population · as of {POPULATION_AS_OF}</p>
          <p className="mt-3 border-t border-black px-4 pt-3 text-center text-xs">{view.description}</p>
        </div>
      </section>
    </div>
  );
}
