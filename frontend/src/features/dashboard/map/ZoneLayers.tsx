import L from 'leaflet';
import { Marker, Polygon, Tooltip } from 'react-leaflet';
import evacMarkerIcon from '../../../assets/dashboard/evac-marker.png';
import { SAFE_ZONES } from '../../../data/barangayMap';
import { useEvacuationCenters } from '../../../lib/evacuationCenters';
import { useHazardZones } from '../../../lib/hazardZones';
import type { MapLayerKey } from '../../../types/dashboard';

const EVAC_ICON = L.icon({ iconUrl: evacMarkerIcon, iconSize: [45, 40], iconAnchor: [22, 36] });

// Colors come from the .map-zone--* classes in index.css. Pass className to the shape so Leaflet applies it when created.
const SAFE_CLASS = 'map-zone map-zone--safe';
const DANGER_CLASS = 'map-zone map-zone--danger';
const EVACUATION_CLASS = 'map-zone map-zone--evacuation';

interface ZoneLayersProps {
  visible: Readonly<Record<MapLayerKey, boolean>>;
}

/** Planning area overlays (low-risk upland areas, admin-managed hazard zones, and live evacuation centers). */
export function ZoneLayers({ visible }: ZoneLayersProps) {
  const hazardZones = useHazardZones();
  const evacuationCenters = useEvacuationCenters();

  return (
    <>
      {visible.safe &&
        SAFE_ZONES.slice(0, 1).map((zone) => (
          <Polygon key={zone.id} positions={[...zone.polygon]} className={SAFE_CLASS}>
            <Tooltip>
              <span className="font-semibold">{zone.name}</span>
              {zone.description && <span className="block text-xs">{zone.description}</span>}
            </Tooltip>
          </Polygon>
        ))}
      {visible.danger &&
        hazardZones
          .filter((zone) => zone.active)
          .slice(0, 1)
          .map((zone) => (
              <Polygon key={zone.id} positions={[...zone.polygon]} className={DANGER_CLASS}>
                <Tooltip sticky>
                  <span className="block font-semibold">{zone.name}</span>
                  {zone.description && <span className="block text-xs">{zone.description}</span>}
                </Tooltip>
              </Polygon>
            ))}
      {visible.evacuation && (
        <>
          {evacuationCenters.map((center) => (
            <Polygon key={`evac-zone-${center.id}`} positions={[...center.coveragePolygon]} className={EVACUATION_CLASS}>
              <Tooltip>
                <span className="font-semibold">Evacuation Zone: {center.name}</span>
                <span className="block text-xs">
                  {center.isFull ? 'FULL' : 'Available'} · {center.evacuees}/{center.capacity} evacuees
                </span>
              </Tooltip>
            </Polygon>
          ))}
          {evacuationCenters.map((center) => (
            <Marker key={center.id} position={center.position} icon={EVAC_ICON}>
              <Tooltip>
                <span className="font-semibold">{center.name}</span>
                <span className="block text-xs">
                  {center.isFull ? 'FULL' : 'Available'} · {center.evacuees}/{center.capacity} evacuees
                </span>
              </Tooltip>
            </Marker>
          ))}
        </>
      )}
    </>
  );
}
