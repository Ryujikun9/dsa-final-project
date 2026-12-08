import { useState } from 'react';
import { Link } from 'react-router';
import { useWithBase } from '../../lib/routeBase';
import { hotlinesPath } from '../../routes';
import { EvacuationCenterList } from './components/EvacuationCenterList';
import { EvacuationMap } from './components/EvacuationMap';

/** Evacuation Plans (flow screen 5). Selecting a center highlights it and pans the map; there is no detail screen. Emergency Hotlines opens the Hotlines page. */
export function EvacuationPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const withBase = useWithBase();

  return (
    <div className="flex gap-6 pt-16 pr-16 pb-16 pl-16.25">
      <EvacuationMap selectedId={selectedId} onSelect={setSelectedId} />
      <div className="flex h-evac-h w-evac-side shrink-0 flex-col gap-5">
        <EvacuationCenterList selectedId={selectedId} onSelect={setSelectedId} />
        <Link
          to={withBase(hotlinesPath('police'))}
          className="flex h-15 shrink-0 items-center justify-center rounded-xl bg-primary text-base font-bold text-card hover:brightness-110"
        >
          Emergency Hotlines
        </Link>
      </div>
    </div>
  );
}
