import { useNavigate } from 'react-router';
import { useWithBase } from '../../lib/routeBase';
import { hotlinesPath } from '../../routes';
import { EvacuationCenterList } from './components/EvacuationCenterList';
import { EvacuationMap } from './components/EvacuationMap';
import { useEvacuationRouting } from './useEvacuationRouting';

/**
 * Evacuation Plans (flow screen 5). Selecting a center highlights it and pans the map.
 * Start Route draws the shortest road route to it (Dijkstra), from your location or a point you click on the map.
 */
export function EvacuationPage() {
  const navigate = useNavigate();
  const withBase = useWithBase();
  const { centers, selectedId, select, userLocation, setUserLocation, locate, route, toggleRoute, focus } =
    useEvacuationRouting();

  const routing = route !== null && route.id === selectedId;

  return (
    <div className="flex gap-6 pt-16 pr-16 pb-16 pl-16.25">
      <EvacuationMap
        centers={centers}
        selectedId={selectedId}
        onSelect={select}
        userLocation={userLocation}
        route={route}
        focus={focus}
        onPickLocation={setUserLocation}
        onLocate={locate}
      />
      <div className="flex h-evac-h w-evac-side shrink-0 flex-col gap-5">
        <EvacuationCenterList centers={centers} selectedId={selectedId} onSelect={select} />
        <button
          type="button"
          onClick={toggleRoute}
          disabled={selectedId === null}
          title={selectedId === null ? 'Select an evacuation center first' : undefined}
          className={`h-15 shrink-0 cursor-pointer rounded-xl border border-primary text-base font-bold disabled:cursor-not-allowed disabled:opacity-50 ${
            routing ? 'bg-white text-primary hover:bg-surface' : 'bg-primary text-card hover:brightness-110'
          }`}
        >
          {routing ? 'Stop Route' : 'Start Route'}
        </button>
        <button
          type="button"
          onClick={() => navigate(withBase(hotlinesPath('police')))}
          className="h-15 shrink-0 cursor-pointer rounded-xl bg-primary text-base font-bold text-card hover:brightness-110"
        >
          Emergency Hotlines
        </button>
      </div>
    </div>
  );
}
