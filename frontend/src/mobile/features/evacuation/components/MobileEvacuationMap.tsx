import L from 'leaflet';
import { useEffect } from 'react';
import { CircleMarker, MapContainer, Marker, Polygon, TileLayer, Tooltip, useMap } from 'react-leaflet';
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

/** Leaflet only re-measures itself on window resizes. This also re-measures when the map's own box changes (sheet opened or closed). */
function InvalidateOnResize() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

interface MobileEvacuationMapProps {
  centers: readonly RoutedCenter[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  userLocation: LatLng;
  route: RoutedCenter | null;
  focus: LatLng | null;
  /** Tapping the map moves "your location" there, like clicking the map on desktop. */
  onPickLocation: (position: LatLng) => void;
}

/** Evacuation map. It fills the space above the controls and is never covered by them. */
export function MobileEvacuationMap({
  centers,
  selectedId,
  onSelect,
  userLocation,
  route,
  focus,
  onPickLocation,
}: MobileEvacuationMapProps) {
  return (
    <MapContainer
      center={EVACUATION_MAP_CENTER}
      zoom={EVACUATION_MAP_ZOOM}
      zoomControl={false}
      attributionControl={false}
      className="absolute inset-0"
    >
      <TileLayer attribution={MAP_ATTRIBUTION} url={MAP_TILE_URL} />
      <Polygon positions={[...BARANGAY_BOUNDARY]} pathOptions={BOUNDARY_STYLE} />
      <CircleMarker center={userLocation} radius={7} pathOptions={USER_STYLE}>
        <Tooltip>Your location. Tap the map to move it.</Tooltip>
      </CircleMarker>
      {centers.map((center) => {
        const selected = center.id === selectedId;
        return (
          <Marker key={center.id} position={center.position} icon={EVAC_ICON} eventHandlers={{ click: () => onSelect(center.id) }}>
            {/* Only the selected center keeps its name on the map; the others would pile up on a small screen. */}
            <Tooltip
              key={selected ? 'selected' : 'idle'}
              permanent={selected}
              direction="top"
              offset={[0, -30]}
              className="evac-label evac-label--selected"
            >
              {center.name}
            </Tooltip>
          </Marker>
        );
      })}
      <RouteLayers path={route?.path ?? null} onPickLocation={onPickLocation} />
      <FlyToCenter position={focus} />
      <InvalidateOnResize />
    </MapContainer>
  );
}
