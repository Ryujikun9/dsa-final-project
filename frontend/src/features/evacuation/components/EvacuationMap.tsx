import L from 'leaflet';
import { CircleMarker, MapContainer, Marker, Polygon, TileLayer, Tooltip } from 'react-leaflet';
import evacMarkerIcon from '../../../assets/dashboard/evac-marker.png';
import {
  BARANGAY_BOUNDARY,
  EVACUATION_CENTERS,
  EVACUATION_MAP_CENTER,
  EVACUATION_MAP_ZOOM,
  USER_LOCATION,
} from '../../../data/evacuation';
import '../../../lib/map/leafletPatches';
import { MAP_ATTRIBUTION, MAP_TILE_URL } from '../../../lib/map/mapConfig';
import { FlyToCenter } from './FlyToCenter';
import { MapZoomButtons } from './MapZoomButtons';

const EVAC_ICON = L.icon({ iconUrl: evacMarkerIcon, iconSize: [36, 32], iconAnchor: [18, 28] });
const BOUNDARY_STYLE = { className: 'map-boundary' };
const USER_STYLE = { className: 'map-user' };

interface EvacuationMapProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** Map of the evacuation centers (Figma 832:5096). */
export function EvacuationMap({ selectedId, onSelect }: EvacuationMapProps) {
  const selected = EVACUATION_CENTERS.find((center) => center.id === selectedId) ?? null;

  return (
    <section aria-label="Evacuation map" className="relative h-evac-h min-w-0 flex-1 overflow-hidden rounded-panel bg-white">
      <MapContainer center={EVACUATION_MAP_CENTER} zoom={EVACUATION_MAP_ZOOM} zoomControl={false} className="size-full">
        <TileLayer attribution={MAP_ATTRIBUTION} url={MAP_TILE_URL} />
        <Polygon positions={[...BARANGAY_BOUNDARY]} pathOptions={BOUNDARY_STYLE} />
        <CircleMarker center={USER_LOCATION} radius={7} pathOptions={USER_STYLE}>
          <Tooltip>Your location</Tooltip>
        </CircleMarker>
        {EVACUATION_CENTERS.map((center) => (
          <Marker
            key={center.id}
            position={center.position}
            icon={EVAC_ICON}
            eventHandlers={{ click: () => onSelect(center.id) }}
          >
            <Tooltip
              permanent
              direction="right"
              offset={[14, -10]}
              className={`evac-label ${center.id === selectedId ? 'evac-label--selected' : ''}`}
            >
              {center.name}
            </Tooltip>
          </Marker>
        ))}
        <FlyToCenter position={selected?.position ?? null} />
      </MapContainer>

      <p className="absolute top-7 left-5 z-500 flex h-12 w-45 items-center gap-2.5 rounded-xl border border-ink-soft bg-card pl-4.5 text-label font-bold text-ink-soft">
        <span aria-hidden className="size-3 rounded-full bg-you" />
        Your location
      </p>
      <MapZoomButtons />
    </section>
  );
}
