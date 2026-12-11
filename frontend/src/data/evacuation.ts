import type { LatLng } from '../types/dashboard';
import type { EvacuationSite } from '../types/evacuation';

/**
 * Evacuation Plans data for Barangay 1 (Poblacion), Bacacay, Albay.
 * distanceKm here is only a straight-line fallback from USER_LOCATION: the pages replace it with the
 * road distance worked out by Dijkstra (see features/evacuation/useEvacuationRouting.ts).
 */

export const EVACUATION_MAP_CENTER: LatLng = [13.2933, 123.7936];
export const EVACUATION_MAP_ZOOM = 15;

/** Starting point until the user taps "Your location" or clicks the map. */
export const USER_LOCATION: LatLng = [13.29648, 123.79367];

export const EVACUATION_CENTERS: readonly EvacuationSite[] = [
  {
    id: 'barangay-hall',
    name: 'Barangay 1 Barangay Hall',
    address: 'Barangay 1 (Poblacion), Bacacay',
    coverageArea: 'Purok 1 – Purok 2 & Pier Area',
    coveragePolygon: [
      [13.2971, 123.7934],
      [13.2971, 123.7947],
      [13.2959, 123.7947],
      [13.2959, 123.7934],
    ],
    distanceKm: 0.05,
    position: [13.2967, 123.79408],
    capacity: 50,
    evacuees: 12,
    isFull: false,
    amenities: ['water', 'restroom'],
    roadNode: 'hall_center',
    via: 'Barangay Road',
  },
  {
    id: 'basketball-court',
    name: 'Barangay 1 Basketball Court',
    address: 'Near the Barangay Hall, Barangay 1, Bacacay',
    coverageArea: 'Purok 2 – Coastal Zone',
    coveragePolygon: [
      [13.2970, 123.7946],
      [13.2970, 123.7960],
      [13.2958, 123.7960],
      [13.2958, 123.7946],
    ],
    distanceKm: 0.14,
    position: [13.29665, 123.79499],
    capacity: 120,
    evacuees: 120,
    isFull: true,
    amenities: ['water', 'restroom'],
    roadNode: 'court_center',
    via: 'Barangay Road',
  },
  {
    id: 'east-central-school',
    name: 'Bacacay East Central School',
    address: 'Bacacay East Central School, Bacacay',
    coverageArea: 'Barrameda St & Purok 3 – Purok 6',
    coveragePolygon: [
      [13.2909, 123.7913],
      [13.2909, 123.7933],
      [13.2889, 123.7933],
      [13.2889, 123.7913],
    ],
    distanceKm: 0.75,
    position: [13.28987, 123.7923],
    capacity: 300,
    evacuees: 185,
    isFull: false,
    amenities: ['water', 'medical', 'restroom', 'bed'],
    roadNode: 'school_center',
    via: 'Municipal Road',
  },
];

/** Dotted barangay boundary drawn around the coastal evacuation area (placeholder shape from the Figma mockup). */
export const BARANGAY_BOUNDARY: readonly LatLng[] = [
  [13.2962, 123.7889],
  [13.2961, 123.7938],
  [13.2953, 123.7968],
  [13.2938, 123.7952],
  [13.2932, 123.7915],
  [13.2939, 123.7896],
];
