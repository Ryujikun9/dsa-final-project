import {
  PRIORITY_RESIDENTS,
  POPULATION_AS_OF,
  TOTAL_RESIDENTS,
  countFor,
  shareOfResidents,
} from '../../../../data/demographics';
import type { DemographicView } from '../../../../types/dashboard';
import { DEMOGRAPHIC_APPEARANCE } from '../../demographicAppearance';
import { PopulationDonut } from './PopulationDonut';
import { StatTile } from './StatTile';

interface DemographicsPanelProps {
  view: DemographicView;
}

const format = (value: number) => value.toLocaleString('en-US');

/** Chart area: donut, two stat tiles and the group's description (Figma: Demographic variants). */
export function DemographicsPanel({ view }: DemographicsPanelProps) {
  const overview = view.key === 'population';
  const count = overview ? PRIORITY_RESIDENTS : countFor(view.key);
  const bg = DEMOGRAPHIC_APPEARANCE[view.key].bg;

  return (
    <div role="tabpanel" className="flex flex-1 flex-col px-6 pt-2.5 pb-4">
      <p className="text-xs">Share of the barangay population · as of {POPULATION_AS_OF}</p>

      <div className="flex flex-1 items-center justify-evenly">
        <PopulationDonut focus={view.key} centerLabel={view.centerLabel} />
        <div className="flex flex-col gap-6.5">
          <StatTile
            bg={bg}
            title={overview ? 'Priority sectors' : 'Share of population'}
            value={`${shareOfResidents(count)}%`}
            caption={overview ? `${format(count)} residents` : 'of all residents'}
          />
          <StatTile
            bg={bg}
            large
            title={overview ? 'Total residents' : 'Total count'}
            value={format(overview ? TOTAL_RESIDENTS : count)}
            caption="residents"
          />
        </div>
      </div>

      <p className="border-t border-black pt-3 text-center text-xs">{view.description}</p>
    </div>
  );
}
