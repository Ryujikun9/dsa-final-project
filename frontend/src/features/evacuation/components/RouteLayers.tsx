import { useEffect } from 'react';
import { Polyline, useMap, useMapEvents } from 'react-leaflet';
import type { LatLng } from '../../../types/dashboard';

const ROUTE_STYLE = { color: '#1f60aa', weight: 5, opacity: 0.9, dashArray: '8, 6' };

interface RouteLayersProps {
  /** Points of the active route, or null when no route is running. */
  path: readonly LatLng[] | null;
  /** When given, clicking the map moves "your location" there (desktop demo; leave out on phones). */
  onPickLocation?: (position: LatLng) => void;
}

/** Draws the active route and zooms the map to fit it. Place inside a MapContainer. */
export function RouteLayers({ path, onPickLocation }: RouteLayersProps) {
  const map = useMap();

  useMapEvents({
    click: (event) => onPickLocation?.([event.latlng.lat, event.latlng.lng]),
  });

  useEffect(() => {
    if (path) map.fitBounds([...path], { padding: [45, 45] });
  }, [map, path]);

  return path ? <Polyline positions={[...path]} pathOptions={ROUTE_STYLE} /> : null;
}
