import L from 'leaflet';
import { CircleMarker, MapContainer, Marker, Polygon, TileLayer, Tooltip } from 'react-leaflet';
import evacMarkerIcon from '../../../../assets/dashboard/evac-marker.png';
import {
  BARANGAY_BOUNDARY,
  EVACUATION_MAP_CENTER,
  EVACUATION_MAP_ZOOM,
  USER_LOCATION,
} from '../../../../data/evacuation';
import { FlyToCenter } from '../../../../features/evacuation/components/FlyToCenter';
import { useEvacuationCenters } from '../../../../lib/evacuationCenters';
import '../../../../lib/map/leafletPatches';
import type { LatLng } from '../../../../types/dashboard';
import { MAP_ATTRIBUTION, MAP_TILE_URL } from '../../../../lib/map/mapConfig';

/** Same marker, boundary and labels as the desktop evacuation map. */
const EVAC_ICON = L.icon({ iconUrl: evacMarkerIcon, iconSize: [36, 32], iconAnchor: [18, 28] });
const BOUNDARY_STYLE = { className: 'map-boundary' };
const USER_STYLE = { className: 'map-user' };

/** The bottom sheet covers the lower half, so the phone view sits further south-east to keep the centers above it (Figma). */
const MOBILE_MAP_CENTER: LatLng = [EVACUATION_MAP_CENTER[0] - 0.0032, EVACUATION_MAP_CENTER[1] + 0.0015];

interface MobileEvacuationMapProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** Full-screen evacuation map behind the mobile overlays. */
export function MobileEvacuationMap({ selectedId, onSelect }: MobileEvacuationMapProps) {
  const centers = useEvacuationCenters();
  const selected = centers.find((center) => center.id === selectedId) ?? null;

  return (
    <MapContainer
      center={MOBILE_MAP_CENTER}
      zoom={EVACUATION_MAP_ZOOM}
      zoomControl={false}
      attributionControl={false}
      className="absolute inset-0"
    >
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
          />
        );
      })}
      <CircleMarker center={USER_LOCATION} radius={7} pathOptions={USER_STYLE}>
        <Tooltip>Your location</Tooltip>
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
      <FlyToCenter position={selected?.position ?? null} />
    </MapContainer>
  );
}
