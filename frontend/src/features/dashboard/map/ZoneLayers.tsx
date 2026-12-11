import L from 'leaflet';
import { Marker, Polygon, Tooltip } from 'react-leaflet';
import evacMarkerIcon from '../../../assets/dashboard/evac-marker.png';
import { DANGER_ZONES, EVACUATION_MARKERS, SAFE_ZONES } from '../../../data/barangayMap';
import type { MapLayerKey } from '../../../types/dashboard';

const EVAC_ICON = L.icon({ iconUrl: evacMarkerIcon, iconSize: [45, 40], iconAnchor: [22, 36] });

// Colors come from the .map-zone--* classes in index.css. Pass className as a prop, not in pathOptions:
// Leaflet only applies a class when the shape is created, and pathOptions are applied afterwards.
const SAFE_CLASS = 'map-zone map-zone--safe';
const DANGER_CLASS = 'map-zone map-zone--danger';

interface ZoneLayersProps {
  visible: Readonly<Record<MapLayerKey, boolean>>;
}

/** Planning area overlays (low-risk upland areas, flood-prone coastal areas, and evacuation centers). */
export function ZoneLayers({ visible }: ZoneLayersProps) {
  return (
    <>
      {visible.safe &&
        SAFE_ZONES.map((zone) => (
          <Polygon key={zone.id} positions={zone.polygon} className={SAFE_CLASS}>
            <Tooltip>
              <span className="font-semibold">{zone.name}</span>
              {zone.description && <span className="block text-xs">{zone.description}</span>}
            </Tooltip>
          </Polygon>
        ))}
      {visible.danger &&
        DANGER_ZONES.map((zone) => (
          <Polygon key={zone.id} positions={zone.polygon} className={DANGER_CLASS}>
            <Tooltip>
              <span className="font-semibold">{zone.name}</span>
              {zone.description && <span className="block text-xs">{zone.description}</span>}
            </Tooltip>
          </Polygon>
        ))}
      {visible.evacuation &&
        EVACUATION_MARKERS.map((marker) => (
          <Marker key={marker.id} position={marker.position} icon={EVAC_ICON}>
            <Tooltip>{marker.name}</Tooltip>
          </Marker>
        ))}
    </>
  );
}
