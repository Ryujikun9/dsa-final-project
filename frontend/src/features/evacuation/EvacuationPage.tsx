import { useState } from 'react';
import { EvacuationCenterList } from './components/EvacuationCenterList';
import { EvacuationMap } from './components/EvacuationMap';

/** Evacuation Plans (flow screen 5). Selecting a center highlights it and pans the map; there is no detail screen. */
export function EvacuationPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleHotlines = () => {
    // TODO(unconnected): Emergency Hotlines has no prototype destination on this screen.
  };

  return (
    <div className="flex gap-6 pt-16 pr-16 pb-16 pl-16.25">
      <EvacuationMap selectedId={selectedId} onSelect={setSelectedId} />
      <div className="flex h-evac-h w-evac-side shrink-0 flex-col gap-5">
        <EvacuationCenterList selectedId={selectedId} onSelect={setSelectedId} />
        <button
          type="button"
          onClick={handleHotlines}
          className="h-15 shrink-0 cursor-pointer rounded-xl bg-primary text-base font-bold text-card hover:brightness-110"
        >
          Emergency Hotlines
        </button>
      </div>
    </div>
  );
}
