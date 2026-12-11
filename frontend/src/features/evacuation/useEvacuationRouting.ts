import { useCallback, useEffect, useMemo, useState } from 'react';
import { USER_LOCATION } from '../../data/evacuation';
import { useEvacuationCenters } from '../../lib/evacuationCenters';
import { fetchEvacuationCenters } from '../../services/drrmApi';
import type { LatLng } from '../../types/dashboard';
import type { RoutedCenter } from '../../types/evacuation';

/** State shared by the desktop and mobile Evacuation Plans pages: user location and the selected center. */
export function useEvacuationRouting() {
  const [userLocation, setUserLocation] = useState<LatLng>(USER_LOCATION);
  const [routed, setRouted] = useState<RoutedCenter[]>([]);
  // Capacity, evacuees and Full status set by the admin (Admin > Evacuation Plans).
  const records = useEvacuationCenters();
  const centers = useMemo(
    () =>
      routed.map((center) => {
        const record = records.find((r) => r.id === center.id);
        return record
          ? { ...center, coverageArea: record.coverageArea, capacity: record.capacity, evacuees: record.evacuees, isFull: record.isFull }
          : center;
      }),
    [routed, records],
  );
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  /** Where the map should fly to next (a tapped center or the user's new location). */
  const [focus, setFocus] = useState<LatLng | null>(null);

  // Ask the Java backend (Dijkstra) for the centers ranked from the user's location.
  useEffect(() => {
    let cancelled = false;
    fetchEvacuationCenters(userLocation[0], userLocation[1])
      .then((data) => {
        if (cancelled) return;
        setRouted(data);
        setError(null);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Could not load evacuation centers');
      });
    return () => {
      cancelled = true;
    };
  }, [userLocation]);

  const select = useCallback(
    (id: string) => {
      setSelectedId(id);
      const center = centers.find((item) => item.id === id);
      if (center) setFocus(center.position);
    },
    [centers],
  );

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
      (geoError) => {
        window.alert(
          geoError.code === geoError.PERMISSION_DENIED
            ? 'Location permission was denied. Allow it in your browser settings.'
            : geoError.code === geoError.POSITION_UNAVAILABLE
              ? 'Your location is unavailable. Turn on GPS.'
              : 'Location request timed out. Try again.',
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
    );
  }, []);

  return { centers, error, selectedId, select, userLocation, setUserLocation, locate, focus };
}