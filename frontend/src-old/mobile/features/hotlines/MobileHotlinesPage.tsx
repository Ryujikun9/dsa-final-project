import { Navigate, useParams } from 'react-router';
import { HOTLINE_AGENCIES, HOTLINES, isHotlineAgency } from '../../../data/hotlines';
import { hotlinesPath } from '../../../routes';
import { MobileHotlineCard } from './components/MobileHotlineCard';
import { MobileHotlineChips } from './components/MobileHotlineChips';
import { MobileHotlinesHeader } from './components/MobileHotlinesHeader';
import { useWithBase } from '../../../lib/routeBase';

/** Hotlines on mobile. One page for all five agencies; /hotlines/:agency picks the chip and list, like desktop. */
export function MobileHotlinesPage() {
  const { agency } = useParams();
  const withBase = useWithBase();
  if (!isHotlineAgency(agency)) return <Navigate to={withBase(hotlinesPath('police'))} replace />;

  const label = HOTLINE_AGENCIES.find((item) => item.key === agency)?.label ?? '';

  return (
    <div className="flex flex-1 flex-col bg-white px-3.5 pt-2.25 pb-4">
      <section
        aria-label={`${label} hotlines`}
        className="flex flex-1 flex-col gap-2.5 rounded-slide bg-card px-3.5 pt-3.25 pb-6 shadow-raised"
      >
        <MobileHotlinesHeader />
        <MobileHotlineChips active={agency} />
        <ul className="mt-1 flex flex-col gap-3">
          {HOTLINES[agency].map((hotline) => (
            <li key={hotline.id}>
              <MobileHotlineCard hotline={hotline} category={label} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
