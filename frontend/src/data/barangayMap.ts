import type { LatLng, MapLayerKey, MapMarker, MapZone } from '../types/dashboard';
import { EVACUATION_CENTERS, EVACUATION_MAP_CENTER } from './evacuation';

/** Map view and mock zone layers for the Barangay Map widget (Bacacay area). */

export const MAP_CENTER: LatLng = EVACUATION_MAP_CENTER;
export const MAP_ZOOM = 14;

export const MAP_LAYERS: readonly { key: MapLayerKey; label: string; dotClass: string }[] = [
  { key: 'safe', label: 'Low-risk upland areas', dotClass: 'bg-zone-safe' },
  { key: 'danger', label: 'Flood-prone coastal areas', dotClass: 'bg-zone-danger' },
  { key: 'evacuation', label: 'Evacuation centers', dotClass: 'bg-primary' },
];

export const SAFE_ZONES: readonly MapZone[] = [
  {
    id: 'safe-1',
    name: 'Upland residential & school grounds',
    description: 'Elevated terrain with minimal flood and storm-surge exposure',
    polygon: [
      [13.2875, 123.7755],
      [13.2965, 123.7735],
      [13.3015, 123.7835],
      [13.2925, 123.7895],
      [13.2855, 123.7845],
    ],
  },
];

export const DANGER_ZONES: readonly MapZone[] = [
  {
    id: 'danger-1',
    name: 'Low-lying coastal shoreline',
    description: 'Prone to storm surge, coastal flooding, and strong winds',
    polygon: [
      [13.2895, 123.7975],
      [13.3015, 123.8005],
      [13.3065, 123.8105],
      [13.2945, 123.8135],
      [13.2855, 123.8055],
    ],
  },
];

export const EVACUATION_MARKERS: readonly MapMarker[] = EVACUATION_CENTERS.map(({ id, name, position }) => ({
  id,
  name,
  position,
}));
