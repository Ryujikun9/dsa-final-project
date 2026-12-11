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
    distanceKm: 0.05,
    position: [13.2967, 123.79408],
    coverageArea: 'Brgy. Poblacion & Pier Area',
    coveragePolygon: [
      [13.29750, 123.79328],
      [13.29750, 123.79488],
      [13.29590, 123.79488],
      [13.29590, 123.79328],
    ],
    capacity: 150,
    evacuees: 112,
    isFull: false,
    amenities: ['water', 'restroom'],
    roadNode: 'hall_center',
    via: 'Barangay Road',
  },
  {
    id: 'basketball-court',
    name: 'Barangay 1 Basketball Court',
    address: 'Near the Barangay Hall, Barangay 1, Bacacay',
    distanceKm: 0.14,
    position: [13.29665, 123.79499],
    coverageArea: 'Purok 1 – Purok 3 (Coastal Zone)',
    coveragePolygon: [
      [13.29745, 123.79419],
      [13.29745, 123.79579],
      [13.29585, 123.79579],
      [13.29585, 123.79419],
    ],
    capacity: 250,
    evacuees: 250,
    isFull: true,
    amenities: ['water', 'restroom'],
    roadNode: 'court_center',
    via: 'Barangay Road',
  },
  {
    id: 'east-central-school',
    name: 'Bacacay East Central School',
    address: 'Bacacay East Central School, Bacacay',
    distanceKm: 0.75,
    position: [13.28987, 123.7923],
    coverageArea: 'Barrameda St & Purok 4 – Purok 6',
    coveragePolygon: [
      [13.29067, 123.79150],
      [13.29067, 123.79310],
      [13.28907, 123.79310],
      [13.28907, 123.79150],
    ],
    capacity: 500,
    evacuees: 310,
    isFull: false,
    amenities: ['water', 'medical', 'restroom', 'bed'],
    roadNode: 'school_center',
    via: 'Municipal Road',
  },
];
