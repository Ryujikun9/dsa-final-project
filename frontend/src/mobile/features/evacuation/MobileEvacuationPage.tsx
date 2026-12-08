import { useNavigate } from 'react-router';
import { useEvacuationRouting } from '../../../features/evacuation/useEvacuationRouting';
import { useWithBase } from '../../../lib/routeBase';
import { hotlinesPath } from '../../../routes';
import { MobileEvacuationCenters } from './components/MobileEvacuationCenters';
import { MobileEvacuationMap } from './components/MobileEvacuationMap';

/**
 * Evacuation Plans on mobile: the map on top, the controls and the collapsible centers list underneath.
 * `isolate` keeps the map's own layers (z-index up to 1000) inside this section, so the full-screen menu opens over everything.
 */
export function MobileEvacuationPage() {
  const navigate = useNavigate();
  const withBase = useWithBase();
  const { centers, selectedId, select, userLocation, setUserLocation, locate, route, toggleRoute, focus } =
    useEvacuationRouting();

  const routing = route !== null && route.id === selectedId;

  return (
    <section aria-label="Evacuation plans" className="relative isolate flex flex-1 flex-col">
      <div className="relative min-h-72 flex-1">
        <MobileEvacuationMap
          centers={centers}
          selectedId={selectedId}
          onSelect={select}
          userLocation={userLocation}
          route={route}
          focus={focus}
          onPickLocation={setUserLocation}
        />
      </div>

      <div className="flex flex-col gap-2.5 rounded-t-slide bg-white px-3.5 pt-3 pb-4 shadow-mobile-sheet">
        <div className="flex justify-between">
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
          className={`h-10 w-full cursor-pointer rounded-xl border border-primary text-mobile-priority font-bold shadow-mobile-button disabled:cursor-not-allowed disabled:opacity-50 ${
            routing ? 'bg-white text-primary' : 'bg-primary text-card hover:brightness-110'
          }`}
        >
          {routing && route
            ? `Stop Route · ${route.distanceKm.toFixed(2)} km · ~${route.walkMinutes} min`
            : selectedId === null
              ? 'Select a center to start a route'
              : 'Start Route'}
        </button>
        <MobileEvacuationCenters centers={centers} selectedId={selectedId} onSelect={select} />
      </div>
    </section>
  );
}
