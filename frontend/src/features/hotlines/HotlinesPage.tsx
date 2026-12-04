import { Navigate, useParams } from 'react-router';
import { HotlineCard } from '../../components/HotlineCard';
import { HOTLINE_AGENCIES, HOTLINES, isHotlineAgency } from '../../data/hotlines';
import { hotlinesPath } from '../../routes';
import { HotlinesHeader } from './components/HotlinesHeader';
import { HotlineTabs } from './components/HotlineTabs';
import { SectionHeading } from './components/SectionHeading';
import { useWithBase } from '../../lib/routeBase';

/**
 * Hotlines (flow screens 18-22). One page for all five tabs; /hotlines/:agency picks the tab and data.
 */
export function HotlinesPage() {
  const { agency } = useParams();
  const withBase = useWithBase();
  if (!isHotlineAgency(agency)) return <Navigate to={withBase(hotlinesPath('police'))} replace />;

  const label = HOTLINE_AGENCIES.find((item) => item.key === agency)?.label ?? '';

  return (
    <div className="flex flex-col px-17.75 pt-16 pb-12">
      <HotlinesHeader />
      <div className="mt-13.75">
        <HotlineTabs active={agency} />
      </div>
      <div className="mt-12.5">
        <SectionHeading>{`${label} Hotlines`}</SectionHeading>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-x-5.75 gap-y-6 px-5">
        {HOTLINES[agency].map((hotline) => (
          <HotlineCard key={hotline.id} hotline={hotline} />
        ))}
      </div>
    </div>
  );
}
