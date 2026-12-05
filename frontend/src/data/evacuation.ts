import type { EvacuationCenter, LatLng } from '../types/dashboard';

/** Mock data for Evacuation Plans (Figma 139:3), around the Bacacay town proper. */

export const EVACUATION_MAP_CENTER: LatLng = [13.2935, 123.7912];
export const EVACUATION_MAP_ZOOM = 16;

/** "Your location" (Figma: green dot at Bacacay Port). */
export const USER_LOCATION: LatLng = [13.2966, 123.7909];

export const EVACUATION_CENTERS: readonly EvacuationCenter[] = [
  {
    id: 'divine-mercy-chapel',
    name: 'Divine Mercy Chapel',
    address: 'Pier Rd, Bacacay',
    distanceKm: 0.15,
    position: [13.2956, 123.7918],
    amenities: ['water', 'medical', 'restroom', 'bed'],
  },
  {
    id: 'barangay-hall',
    name: 'Barangay Hall',
    address: 'Brgy. Poblacion, Bacacay',
    distanceKm: 0.35,
    position: [13.2944, 123.7921],
    amenities: ['water', 'medical', 'restroom', 'bed'],
  },
  {
    id: 'bacacay-east-central-school',
    name: 'Bacacay East Central School',
    address: 'Barrameda St, Bacacay',
    distanceKm: 1.0,
    position: [13.2892, 123.7899],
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
