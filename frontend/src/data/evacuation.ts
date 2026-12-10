import type { EvacuationCenter, LatLng } from '../types/dashboard';

/** Mock data for Evacuation Plans (Figma 139:3), around the Bacacay town proper. */

export const EVACUATION_MAP_CENTER: LatLng = [13.2935, 123.7912];
export const EVACUATION_MAP_ZOOM = 16;

/** "Your location" (Figma: green dot at Bacacay Port). */
export const USER_LOCATION: LatLng = [13.2966, 123.7909];

export const EVACUATION_CENTERS: readonly EvacuationCenter[] = [
  {
    id: 'barangay-hall',
    name: 'Barangay Hall',
    address: 'Brgy. Poblacion, Bacacay',
    coverageArea: 'Brgy. Poblacion & Pier Area',
    coveragePolygon: [
      [13.2953, 123.7908],
      [13.2954, 123.7934],
      [13.2935, 123.7935],
      [13.2934, 123.7909],
    ],
    distanceKm: 0.35,
    position: [13.2944, 123.7921],
    capacity: 150,
    evacuees: 112,
    isFull: false,
    amenities: ['water', 'medical', 'restroom', 'bed'],
  },
  {
    id: 'barangay-court',
    name: 'Barangay Covered Court',
    address: 'Purok 2, Brgy. Poblacion, Bacacay',
    coverageArea: 'Purok 1 – Purok 3 (Coastal Zone)',
    coveragePolygon: [
      [13.2966, 123.7903],
      [13.2965, 123.7933],
      [13.2948, 123.7933],
      [13.2949, 123.7903],
    ],
    distanceKm: 0.25,
    position: [13.2956, 123.7918],
    capacity: 250,
    evacuees: 250,
    isFull: true,
    amenities: ['water', 'medical', 'restroom', 'bed'],
  },
  {
    id: 'becs',
    name: 'Bacacay East Central School (BECS)',
    address: 'Barrameda St, Bacacay',
    coverageArea: 'Barrameda St & Purok 4 – Purok 6',
    coveragePolygon: [
      [13.2906, 123.7882],
      [13.2906, 123.7918],
      [13.2878, 123.7918],
      [13.2878, 123.7882],
    ],
    distanceKm: 1.0,
    position: [13.2892, 123.7899],
    capacity: 500,
    evacuees: 310,
    isFull: false,
    amenities: ['water', 'medical', 'restroom', 'bed'],
  },
];

/** Dotted barangay boundary drawn around the coastal evacuation area. */
export const BARANGAY_BOUNDARY: readonly LatLng[] = [
  [13.2962, 123.7889],
  [13.2961, 123.7938],
  [13.2953, 123.7968],
  [13.2938, 123.7952],
  [13.2932, 123.7915],
  [13.2939, 123.7896],
];
