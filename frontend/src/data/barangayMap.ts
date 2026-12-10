import type { LatLng, MapLayerKey, MapMarker, MapZone } from '../types/dashboard';

/** Map view and mock zone layers for the Barangay Map widget (Legazpi City area). */

export const MAP_CENTER: LatLng = [13.1445, 123.7465];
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
      [13.1385, 123.7305],
      [13.1475, 123.7285],
      [13.1525, 123.7385],
      [13.1435, 123.7445],
      [13.1365, 123.7395],
    ],
  },
];

export const DANGER_ZONES: readonly MapZone[] = [
  {
    id: 'danger-1',
    name: 'Low-lying coastal shoreline',
    description: 'Prone to storm surge, coastal flooding, and strong winds',
    polygon: [
      [13.1405, 123.7525],
      [13.1525, 123.7555],
      [13.1575, 123.7655],
      [13.1455, 123.7685],
      [13.1365, 123.7605],
    ],
  },
];

export const EVACUATION_MARKERS: readonly MapMarker[] = [
  { id: 'evac-1', name: 'Barangay Hall', position: [13.1495, 123.7425] },
  { id: 'evac-2', name: 'Barangay Covered Court', position: [13.1395, 123.7345] },
  { id: 'evac-3', name: 'Bacacay East Central School (BECS)', position: [13.1335, 123.7445] },
];
