import L from 'leaflet';
import { CircleMarker, MapContainer, Marker, Polygon, TileLayer, Tooltip } from 'react-leaflet';
import evacMarkerIcon from '../../../assets/dashboard/evac-marker.png';
import {
  BARANGAY_BOUNDARY,
  EVACUATION_MAP_CENTER,
  EVACUATION_MAP_ZOOM,
  USER_LOCATION,
} from '../../../data/evacuation';
import { useEvacuationCenters } from '../../../lib/evacuationCenters';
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

/** Map of the evacuation centers with coverage areas and Full/Available status. */
export function EvacuationMap({ selectedId, onSelect }: EvacuationMapProps) {
  const centers = useEvacuationCenters();
  const selected = centers.find((center) => center.id === selectedId) ?? null;

  return (
    <section aria-label="Evacuation map" className="relative h-evac-h min-w-0 flex-1 overflow-hidden rounded-panel bg-white">
      <MapContainer center={EVACUATION_MAP_CENTER} zoom={EVACUATION_MAP_ZOOM} zoomControl={false} className="size-full">
        <TileLayer attribution={MAP_ATTRIBUTION} url={MAP_TILE_URL} />
        <Polygon positions={[...BARANGAY_BOUNDARY]} pathOptions={BOUNDARY_STYLE} />
        {centers.map((center) => {
          const isSelected = center.id === selectedId;
          const color = center.isFull ? '#ff383c' : '#18794e';
          return (
            <Polygon
              key={`${center.id}-coverage`}
              positions={[...center.coveragePolygon]}
              pathOptions={{
                color,
                weight: isSelected ? 2.5 : 1.5,
                dashArray: isSelected ? undefined : '4 4',
                fillColor: color,
                fillOpacity: isSelected ? 0.24 : 0.1,
              }}
              eventHandlers={{ click: () => onSelect(center.id) }}
            >
              <Tooltip sticky>
                {center.name} coverage: {center.coverageArea} ({center.evacuees}/{center.capacity})
              </Tooltip>
            </Polygon>
          );
        })}
        <CircleMarker center={USER_LOCATION} radius={7} pathOptions={USER_STYLE}>
          <Tooltip>Your location</Tooltip>
        </CircleMarker>
        {centers.map((center) => (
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
              className={`evac-label ${center.id === selectedId ? 'evac-label--selected' : ''} ${
                center.isFull ? 'evac-label--full' : ''
              }`}
            >
              {center.name} {center.isFull ? '(FULL)' : `(${center.evacuees}/${center.capacity})`}
            </Tooltip>
          </Marker>
        ))}
        <FlyToCenter position={selected?.position ?? null} />
      </MapContainer>

      <div className="absolute top-7 left-5 z-500 flex flex-wrap items-center gap-2">
        <p className="flex h-12 items-center gap-2.5 rounded-xl border border-ink-soft bg-card px-4 text-label font-bold text-ink-soft">
          <span aria-hidden className="size-3 rounded-full bg-you" />
          Your location
        </p>
        <p className="flex h-12 items-center gap-3 rounded-xl border border-ink-soft/30 bg-card px-4 text-xs font-bold text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-full bg-zone-safe" />
            Available
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-full bg-danger" />
            Full
          </span>
        </p>
      </div>
      <MapZoomButtons />
    </section>
  );
}
