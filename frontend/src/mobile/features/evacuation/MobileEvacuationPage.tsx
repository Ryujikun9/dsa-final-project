import { useNavigate } from 'react-router';
import { useEvacuationRouting } from '../../../features/evacuation/useEvacuationRouting';
import { useWithBase } from '../../../lib/routeBase';
import { hotlinesPath } from '../../../routes';
import { MobileEvacuationCenters } from './components/MobileEvacuationCenters';
import { MobileEvacuationMap } from './components/MobileEvacuationMap';

/** Evacuation Plans on mobile: full-screen map with the centers in a collapsible sheet at the bottom. */
export function MobileEvacuationPage() {
  const navigate = useNavigate();
  const withBase = useWithBase();
  const { centers, selectedId, select, userLocation, locate, route, toggleRoute, focus } = useEvacuationRouting();

  const routing = route !== null && route.id === selectedId;

  return (
    <section aria-label="Evacuation map" className="relative flex-1 overflow-hidden">
      <MobileEvacuationMap
        centers={centers}
        selectedId={selectedId}
        onSelect={select}
        userLocation={userLocation}
        route={route}
        focus={focus}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-7 z-500 flex flex-col gap-3.25 pr-7 pl-8.5">
        <div className="pointer-events-auto flex justify-between">
          <button
            type="button"
            onClick={locate}
            className="flex h-10 w-mobile-evac-pill cursor-pointer items-center gap-3.5 rounded-xl border border-ink-soft/50 bg-card pl-3.5 text-sm font-bold text-ink-soft"
          >
            <span aria-hidden className="size-3 rounded-full bg-you" />
            Your location
          </button>
          <button
            type="button"
            onClick={() => navigate(withBase(hotlinesPath('police')))}
            className="h-10 w-mobile-evac-hotlines cursor-pointer rounded-xl bg-primary text-mobile-priority font-bold text-card shadow-mobile-button hover:brightness-110"
          >
            Emergency Hotlines
          </button>
        </div>
        <button
          type="button"
          onClick={toggleRoute}
          disabled={selectedId === null}
          className={`pointer-events-auto h-10 w-full cursor-pointer rounded-xl border border-primary text-mobile-priority font-bold shadow-mobile-button disabled:cursor-not-allowed disabled:opacity-50 ${
            routing ? 'bg-white text-primary' : 'bg-primary text-card hover:brightness-110'
          }`}
        >
          {routing && route
            ? `Stop Route · ${route.distanceKm.toFixed(2)} km · ~${route.walkMinutes} min`
            : selectedId === null
              ? 'Select a center to start a route'
              : 'Start Route'}
        </button>
        <div className="pointer-events-auto">
          <MobileEvacuationCenters centers={centers} selectedId={selectedId} onSelect={select} />
        </div>
      </div>
    </section>
  );
}
