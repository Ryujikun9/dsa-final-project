import L from 'leaflet';
import { CircleMarker, MapContainer, Marker, Polygon, TileLayer, Tooltip } from 'react-leaflet';
import evacMarkerIcon from '../../../../assets/dashboard/evac-marker.png';
import { BARANGAY_BOUNDARY, EVACUATION_MAP_CENTER, EVACUATION_MAP_ZOOM } from '../../../../data/evacuation';
import { FlyToCenter } from '../../../../features/evacuation/components/FlyToCenter';
import { RouteLayers } from '../../../../features/evacuation/components/RouteLayers';
import '../../../../lib/map/leafletPatches';
import { MAP_ATTRIBUTION, MAP_TILE_URL } from '../../../../lib/map/mapConfig';
import type { LatLng } from '../../../../types/dashboard';
import type { RoutedCenter } from '../../../../types/evacuation';

/** Same marker, boundary and labels as the desktop evacuation map. */
const EVAC_ICON = L.icon({ iconUrl: evacMarkerIcon, iconSize: [36, 32], iconAnchor: [18, 28] });
const BOUNDARY_STYLE = { className: 'map-boundary' };
const USER_STYLE = { className: 'map-user' };

/**
 * The bottom sheet covers the lower half, so the phone view sits further south to keep the centers above it.
 * If a marker is hidden behind the sheet on your phone, change the 0.0064 (bigger = markers sit higher on screen).
 */
const MOBILE_MAP_CENTER: LatLng = [EVACUATION_MAP_CENTER[0] - 0.0064, EVACUATION_MAP_CENTER[1]];

interface MobileEvacuationMapProps {
  centers: readonly RoutedCenter[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  userLocation: LatLng;
  route: RoutedCenter | null;
  focus: LatLng | null;
}

/** Full-screen evacuation map behind the mobile overlays. */
export function MobileEvacuationMap({ centers, selectedId, onSelect, userLocation, route, focus }: MobileEvacuationMapProps) {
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
      <CircleMarker center={userLocation} radius={7} pathOptions={USER_STYLE}>
        <Tooltip>Your location</Tooltip>
      </CircleMarker>
      {centers.map((center) => (
        <Marker key={center.id} position={center.position} icon={EVAC_ICON} eventHandlers={{ click: () => onSelect(center.id) }}>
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
      <RouteLayers path={route?.path ?? null} />
      <FlyToCenter position={focus} />
    </MapContainer>
  );
}
