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
    coverageArea: 'Brgy. 1 Poblacion & Barangay Hall Vicinity',
    coveragePolygon: [
      [13.2974, 123.7932],
      [13.2974, 123.7946],
      [13.296, 123.7946],
      [13.296, 123.7932],
    ],
    distanceKm: 0.05,
    position: [13.2967, 123.79408],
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
    coverageArea: 'Purok 1 – Purok 3 (Coastal & Court Area)',
    coveragePolygon: [
      [13.2974, 123.7947],
      [13.2974, 123.796],
      [13.2959, 123.796],
      [13.2959, 123.7947],
    ],
    distanceKm: 0.14,
    position: [13.29665, 123.79499],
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
    coverageArea: 'Barrameda St & Purok 4 – Purok 6',
    coveragePolygon: [
      [13.2912, 123.7908],
      [13.2912, 123.7938],
      [13.2886, 123.7938],
      [13.2886, 123.7908],
    ],
    distanceKm: 0.75,
    position: [13.28987, 123.7923],
    capacity: 500,
    evacuees: 310,
    isFull: false,
    amenities: ['water', 'medical', 'restroom', 'bed'],
    roadNode: 'school_center',
    via: 'Municipal Road',
  },
];
