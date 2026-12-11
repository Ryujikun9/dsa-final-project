import { Navigate, useParams } from 'react-router';
import { HotlineCard } from '../../components/HotlineCard';
import { HOTLINE_AGENCIES, isHotlineAgency } from '../../data/hotlines';
import { hotlinesPath } from '../../routes';
import { HotlinesHeader } from './components/HotlinesHeader';
import { HotlineTabs } from './components/HotlineTabs';
import { SectionHeading } from './components/SectionHeading';
import { useHotlineSearch } from './useHotlineSearch';
import { useHotlines } from './useHotlines';
import { useWithBase } from '../../lib/routeBase';

/**
 * Hotlines (flow screens 18-22). One page for all five tabs; /hotlines/:agency picks the tab and data.
 * Typing in the search box lists matching hotlines from every tab; choosing a tab clears the search.
 */
export function HotlinesPage() {
 const { agency } = useParams();
const withBase = useWithBase();
const { query, setQuery, results } = useHotlineSearch(agency);
const tabHotlines = useHotlines(agency);
if (!isHotlineAgency(agency)) return <Navigate to={withBase(hotlinesPath('police'))} replace />;

const label = HOTLINE_AGENCIES.find((item) => item.key === agency)?.label ?? '';
const hotlines = results ? results.map((match) => match.hotline) : tabHotlines;
  const heading = results ? `Search results (${results.length})` : `${label} Hotlines`;

  return (
    <div className="flex flex-col px-17.75 pt-16 pb-12">
      <HotlinesHeader query={query} onSearch={setQuery} />
      <div className="mt-13.75">
        <HotlineTabs active={agency} />
      </div>
      <div className="mt-12.5">
        <SectionHeading>{heading}</SectionHeading>
      </div>
      {results && results.length === 0 && (
        <p role="status" className="mt-5 px-5 text-xl text-muted">
          No hotlines match “{query.trim()}”.
        </p>
      )}
      <div className="mt-5 grid grid-cols-2 gap-x-5.75 gap-y-6 px-5">
        {hotlines.map((hotline) => (
          <HotlineCard key={hotline.id} hotline={hotline} />
        ))}
      </div>
    </div>
  );
}
