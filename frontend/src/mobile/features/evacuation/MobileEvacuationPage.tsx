import { useState } from 'react';
import { MobileEvacuationCenters } from './components/MobileEvacuationCenters';
import { MobileEvacuationMap } from './components/MobileEvacuationMap';

/** Evacuation Plans on mobile: full-screen map with the centers in a collapsible sheet at the bottom. */
export function MobileEvacuationPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleHotlines = () => {
    // TODO(unconnected): Emergency Hotlines has no prototype destination on this screen, same as desktop.
  };

  return (
    <section aria-label="Evacuation map" className="relative flex-1 overflow-hidden">
      <MobileEvacuationMap selectedId={selectedId} onSelect={setSelectedId} />
      <div className="pointer-events-none absolute inset-x-0 bottom-7 z-500 flex flex-col gap-3.25 pr-7 pl-8.5">
        <div className="pointer-events-auto flex justify-between">
          <p className="flex h-10 w-mobile-evac-pill items-center gap-3.5 rounded-xl border border-ink-soft/50 bg-card pl-3.5 text-sm font-bold text-ink-soft">
            <span aria-hidden className="size-3 rounded-full bg-you" />
            Your location
          </p>
          <button
            type="button"
            onClick={handleHotlines}
            className="h-10 w-mobile-evac-hotlines cursor-pointer rounded-xl bg-primary text-mobile-priority font-bold text-card shadow-mobile-button hover:brightness-110"
          >
            Emergency Hotlines
          </button>
        </div>
        <div className="pointer-events-auto">
          <MobileEvacuationCenters selectedId={selectedId} onSelect={setSelectedId} />
        </div>
      </div>
    </section>
  );
}
