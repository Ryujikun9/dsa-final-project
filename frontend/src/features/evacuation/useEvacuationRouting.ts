import { useCallback, useMemo, useState } from 'react';
import { EVACUATION_CENTERS, USER_LOCATION } from '../../data/evacuation';
import { ROAD_EDGES, ROAD_NODES } from '../../data/roadNetwork';
import { haversineKm, pathLengthKm, walkMinutes } from '../../lib/geo';
import { buildGraph, dijkstra, pathTo } from '../../lib/routing/dijkstra';
import type { LatLng } from '../../types/dashboard';
import type { RoutedCenter } from '../../types/evacuation';

/** Built once: the road graph never changes while the app runs. */
const GRAPH = buildGraph(ROAD_NODES, ROAD_EDGES);

/** The road node closest to a point (linear scan, O(V)). */
function nearestRoadNode(point: LatLng): string {
  let best = '';
  let bestKm = Infinity;
  for (const [id, position] of Object.entries(ROAD_NODES)) {
    const km = haversineKm(point, position);
    if (km < bestKm) {
      bestKm = km;
      best = id;
    }
  }
  return best;
}

/** Every center with its road distance from the user, nearest first. One Dijkstra run covers all of them. */
function routeCenters(userLocation: LatLng): RoutedCenter[] {
  const paths = dijkstra(GRAPH, nearestRoadNode(userLocation));
  return EVACUATION_CENTERS.map((center) => {
    const nodes = pathTo(paths, center.roadNode);
    const path: LatLng[] =
      nodes.length > 0
        ? [userLocation, ...nodes.map((id) => ROAD_NODES[id]), center.position]
        : [userLocation, center.position]; // not connected to the road graph: straight line
    const distanceKm = pathLengthKm(path);
    return { ...center, distanceKm, walkMinutes: walkMinutes(distanceKm), path };
  }).sort((a, b) => a.distanceKm - b.distanceKm);
}

/** State shared by the desktop and mobile Evacuation Plans pages: user location, selection and the active route. */
export function useEvacuationRouting() {
  const [userLocation, setUserLocation] = useState<LatLng>(USER_LOCATION);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [routeId, setRouteId] = useState<string | null>(null);
  /** Where the map should fly to next (a tapped center or the user's new location). */
  const [focus, setFocus] = useState<LatLng | null>(null);

  const centers = useMemo(() => routeCenters(userLocation), [userLocation]);
  const route = routeId ? (centers.find((center) => center.id === routeId) ?? null) : null;

  const select = useCallback((id: string) => {
    setSelectedId(id);
    setRouteId((current) => (current === id ? current : null));
    const center = EVACUATION_CENTERS.find((item) => item.id === id);
    if (center) setFocus(center.position);
  }, []);

  /** Start the route to the selected center, or stop it if it is already running. */
  const toggleRoute = useCallback(() => {
    if (selectedId) setRouteId((current) => (current === selectedId ? null : selectedId));
  }, [selectedId]);

  /** Use the device's GPS. Browsers only allow this on HTTPS or localhost. */
  const locate = useCallback(() => {
    if (!navigator.geolocation) {
      window.alert("Your browser doesn't support location.");
      return;
    }
    if (!window.isSecureContext) {
      window.alert('Location needs HTTPS. Open the site using an https:// link.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const here: LatLng = [position.coords.latitude, position.coords.longitude];
        setUserLocation(here);
        setFocus(here);
      },
      (error) => {
        window.alert(
          error.code === error.PERMISSION_DENIED
            ? 'Location permission was denied. Allow it in your browser settings.'
            : error.code === error.POSITION_UNAVAILABLE
              ? 'Your location is unavailable. Turn on GPS.'
              : 'Location request timed out. Try again.',
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
    );
  }, []);

  return { centers, selectedId, select, userLocation, setUserLocation, locate, route, toggleRoute, focus };
}
