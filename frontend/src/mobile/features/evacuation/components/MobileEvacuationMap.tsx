import L from 'leaflet';
import { useEffect } from 'react';
import { CircleMarker, MapContainer, Marker, Polygon, TileLayer, Tooltip, useMap } from 'react-leaflet';
import evacMarkerIcon from '../../../../assets/dashboard/evac-marker.png';
import { EVACUATION_MAP_CENTER, EVACUATION_MAP_ZOOM } from '../../../../data/evacuation';
import { ZoneLayers } from '../../../../features/dashboard/map/ZoneLayers';
import { FlyToCenter } from '../../../../features/evacuation/components/FlyToCenter';
import { PickLocationOnClick } from '../../../../features/evacuation/components/PickLocationOnClick';
import '../../../../lib/map/leafletPatches';
import { MAP_ATTRIBUTION, MAP_TILE_URL } from '../../../../lib/map/mapConfig';
import type { LatLng } from '../../../../types/dashboard';
import type { RoutedCenter } from '../../../../types/evacuation';

/** Same markers, zones and labels as the desktop evacuation map. */
const EVAC_ICON = L.icon({ iconUrl: evacMarkerIcon, iconSize: [36, 32], iconAnchor: [18, 28] });
const ZONES_VISIBLE = { safe: true, danger: true, evacuation: false } as const;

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
  onSelect: (id: string) => void;
  userLocation: LatLng;
  focus: LatLng | null;
  /** Tapping the map moves "your location" there, like clicking the map on desktop. */
  onPickLocation: (position: LatLng) => void;
}

/** Evacuation map. It fills the space above the controls and is never covered by them. */
export function MobileEvacuationMap({
  centers,
  onSelect,
  userLocation,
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
      <ZoneLayers visible={ZONES_VISIBLE} />
      {centers.map((center) => {
        if (center.coveragePolygon.length === 0) return null;
        const color = center.isFull ? '#ff383c' : '#18794e';
        return (
          <Polygon
            key={`${center.id}-coverage`}
            positions={[...center.coveragePolygon]}
            pathOptions={{
              color,
              weight: 1.5,
              dashArray: '4 4',
              fillColor: color,
              fillOpacity: 0.12,
            }}
            eventHandlers={{ click: () => onSelect(center.id) }}
          />
        );
      })}
      <CircleMarker center={userLocation} radius={7} className="map-user">
        <Tooltip>Your location. Tap the map to move it.</Tooltip>
      </CircleMarker>
      {centers.map((center) => {
        return (
          <Marker key={center.id} position={center.position} icon={EVAC_ICON} eventHandlers={{ click: () => onSelect(center.id) }}>
            {/* Names stay hidden on the map; the list below names each center. */}
            <Tooltip
              direction="top"
              offset={[0, -30]}
              className={`evac-label evac-label--selected ${center.isFull ? 'evac-label--full' : ''}`}
            >
              {center.name} {center.isFull ? '(FULL)' : `(${center.evacuees}/${center.capacity})`}
            </Tooltip>
          </Marker>
        );
      })}
      <PickLocationOnClick onPick={onPickLocation} />
      <FlyToCenter position={focus} />
      <InvalidateOnResize />
    </MapContainer>
  );
}
