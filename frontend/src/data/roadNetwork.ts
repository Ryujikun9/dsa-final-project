import type { LatLng } from '../types/dashboard';

/**
 * Road graph used for routing (Dijkstra). Coordinates are [lat, lng].
 * NOTE: junction_1..3 are rough estimates read from the map. Replace them with surveyed points when available.
 */
export const ROAD_NODES: Readonly<Record<string, LatLng>> = {
  user_default: [13.29648, 123.79367],
  hall_center: [13.2967, 123.79408],
  court_center: [13.29665, 123.79499],
  junction_1: [13.29581, 123.79401],
  junction_2: [13.29414, 123.79276],
  junction_3: [13.29113, 123.79203],
  school_center: [13.28987, 123.7923],
};

/** Roads between nodes (two-way). */
export const ROAD_EDGES: readonly (readonly [string, string])[] = [
  ['user_default', 'hall_center'],
  ['hall_center', 'court_center'],
  ['user_default', 'junction_1'],
  ['hall_center', 'junction_1'],
  ['junction_1', 'junction_2'],
  ['junction_2', 'junction_3'],
  ['junction_3', 'school_center'],
];
