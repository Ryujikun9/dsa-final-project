import { useState } from 'react';
import L from 'leaflet';
import { CircleMarker, MapContainer, Marker, Polygon, TileLayer, Tooltip } from 'react-leaflet';
import evacMarkerIcon from '../../../assets/dashboard/evac-marker.png';
import { BARANGAY_BOUNDARY, EVACUATION_MAP_CENTER, EVACUATION_MAP_ZOOM } from '../../../data/evacuation';
import '../../../lib/map/leafletPatches';
import { MAP_ATTRIBUTION, MAP_MAX_NATIVE_ZOOM, MAP_MAX_ZOOM, MAP_TILE_URL } from '../../../lib/map/mapConfig';
import type { LatLng } from '../../../types/dashboard';
import type { RoutedCenter } from '../../../types/evacuation';
import { FlyToCenter } from './FlyToCenter';
import { MapZoomButtons } from './MapZoomButtons';
import { RouteLayers } from './RouteLayers';

const EVAC_ICON = L.icon({ iconUrl: evacMarkerIcon, iconSize: [36, 32], iconAnchor: [18, 28] });
const BOUNDARY_STYLE = { className: 'map-boundary' };
const USER_STYLE = { className: 'map-user' };

interface EvacuationMapProps {
  centers: readonly RoutedCenter[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  userLocation: LatLng;
  /** The route being shown, or null. */
  route: RoutedCenter | null;
  /** Where the map should fly to. */
  focus: LatLng | null;
  onPickLocation: (position: LatLng) => void;
  onLocate: () => void;
}

/** Map of the evacuation centers (Figma 832:5096), with the shortest route drawn when one is started. */
export function EvacuationMap({
  centers,
  selectedId,
  onSelect,
  userLocation,
  route,
  focus,
  onPickLocation,
  onLocate,
}: EvacuationMapProps) {
  const [map, setMap] = useState<L.Map | null>(null);
  return (
    <section aria-label="Evacuation map" className="relative h-evac-h min-w-0 flex-1 overflow-hidden rounded-panel bg-white">
      <MapContainer ref={setMap} center={EVACUATION_MAP_CENTER} zoom={EVACUATION_MAP_ZOOM} maxZoom={MAP_MAX_ZOOM} zoomControl={false} className="size-full">
        <TileLayer attribution={MAP_ATTRIBUTION} url={MAP_TILE_URL} maxZoom={MAP_MAX_ZOOM} maxNativeZoom={MAP_MAX_NATIVE_ZOOM} />
        <Polygon positions={[...BARANGAY_BOUNDARY]} pathOptions={BOUNDARY_STYLE} />
        <CircleMarker center={userLocation} radius={7} pathOptions={USER_STYLE}>
          <Tooltip>Your location. Click the map to move it.</Tooltip>
        </CircleMarker>
        {centers.map((center) => (
          <Marker key={center.id} position={center.position} icon={EVAC_ICON} eventHandlers={{ click: () => onSelect(center.id) }}>
            <Tooltip
              permanent
              direction="right"
              offset={[14, -10]}
              className={`evac-label ${center.id === selectedId ? 'evac-label--selected' : ''} ${
                center.isFull ? 'evac-label--full' : ''
              }`}
            >
              {center.name} {center.isFull ? '(FULL)' : `(${center.evacuees}/${center.capacity})`}
            </Tooltip>
          </Marker>
        ))}
        <RouteLayers path={route?.path ?? null} onPickLocation={onPickLocation} />
        <FlyToCenter position={focus} />
      </MapContainer>

      <button
        type="button"
        onClick={onLocate}
        className="absolute top-7 left-5 z-500 flex h-12 w-45 cursor-pointer items-center gap-2.5 rounded-xl border border-ink-soft bg-card pl-4.5 text-label font-bold text-ink-soft hover:brightness-95"
      >
        <span aria-hidden className="size-3 rounded-full bg-you" />
        Your location
      </button>

      {route && (
        <p
          role="status"
          className="absolute bottom-4 left-5 z-500 max-w-md rounded-xl border border-ink-soft bg-card px-4 py-3 text-label font-bold text-ink-soft"
        >
          Route to {route.name} ({route.distanceKm.toFixed(2)} km, ~{route.walkMinutes} min walk via {route.via})
        </p>
      )}
      <MapZoomButtons map={map} />
    </section>
  );
}
