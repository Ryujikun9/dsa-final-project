import type { LatLng } from '../types/dashboard';

const EARTH_RADIUS_KM = 6371;
const WALKING_KMH = 4.8;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Straight-line (great-circle) distance between two [lat, lng] points, in km. */
export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = toRadians(b[0] - a[0]);
  const dLng = toRadians(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(a[0])) * Math.cos(toRadians(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** Length of a path that passes through the given points in order, in km. */
export function pathLengthKm(points: readonly LatLng[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += haversineKm(points[i - 1], points[i]);
  return total;
}

/** Walking time for a distance, rounded to whole minutes (at least 1). */
export function walkMinutes(km: number): number {
  return Math.max(1, Math.round((km / WALKING_KMH) * 60));
}
