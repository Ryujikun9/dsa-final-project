import { useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { HotlineCard } from '../../components/HotlineCard';
import { HOTLINE_AGENCIES, HOTLINES, isHotlineAgency, searchHotlines } from '../../data/hotlines';
import { hotlinesPath } from '../../routes';
import { HotlinesHeader } from './components/HotlinesHeader';
import { HotlineTabs } from './components/HotlineTabs';
import { SectionHeading } from './components/SectionHeading';
import { useWithBase } from '../../lib/routeBase';

/**
 * Hotlines (flow screens 18-22). One page for all five tabs; /hotlines/:agency picks the tab and data.
 * Typing in the search shows matches from every tab instead.
 */
export function HotlinesPage() {
  const { agency } = useParams();
  const withBase = useWithBase();
  const [query, setQuery] = useState('');
  if (!isHotlineAgency(agency)) return <Navigate to={withBase(hotlinesPath('police'))} replace />;

  const label = HOTLINE_AGENCIES.find((item) => item.key === agency)?.label ?? '';
  const searching = query.trim() !== '';
  const hotlines = searching ? searchHotlines(query).map((result) => result.hotline) : HOTLINES[agency];

  return (
    <div className="flex flex-col px-17.75 pt-16 pb-12">
      <HotlinesHeader onSearch={setQuery} />
      <div className="mt-13.75">
        <HotlineTabs active={agency} />
      </div>
      <div className="mt-12.5">
        <SectionHeading>{searching ? `Search results for “${query.trim()}”` : `${label} Hotlines`}</SectionHeading>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-x-5.75 gap-y-6 px-5">
        {hotlines.map((hotline) => (
          <HotlineCard key={hotline.id} hotline={hotline} />
        ))}
      </div>
      {searching && hotlines.length === 0 && (
        <p role="status" className="mt-2 px-5 text-xl text-black/60">
          No hotline matches “{query.trim()}”. Try an agency name or part of a number.
        </p>
      )}
    </div>
  );
}
