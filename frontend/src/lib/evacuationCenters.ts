import { useMemo, useSyncExternalStore } from 'react';
import { EVACUATION_CENTERS } from '../data/evacuation';
import type { EvacuationCenter } from '../types/dashboard';
import type { RoutedCenter } from '../types/evacuation';

/**
 * Shared evacuation center records (capacity, evacuees, coverage area, and full/available status).
 * Only the admin UI mutates this store; public screens read from it via useEvacuationCenters().
 * Persisted in localStorage so changes propagate across views and open tabs.
 */
const KEY = 'evacuation-centers-records-v1';
const CHANGE = 'evacuation-centers-change';

interface CenterOverride {
  coverageArea?: string;
  capacity?: number;
  evacuees?: number;
  isFull?: boolean;
}

type OverridesMap = Record<string, CenterOverride>;

let cachedRaw: string | null | undefined;
let cachedSnapshot: readonly EvacuationCenter[] = EVACUATION_CENTERS;

function readOverrides(): { raw: string | null; map: OverridesMap } {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { raw: null, map: {} };
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') {
      return { raw, map: parsed as OverridesMap };
    }
  } catch {
    // Ignore malformed storage or private mode restrictions.
  }
  return { raw: null, map: {} };
}

function getSnapshot(): readonly EvacuationCenter[] {
  const { raw, map } = readOverrides();
  if (raw === cachedRaw) {
    return cachedSnapshot;
  }
  cachedRaw = raw;
  cachedSnapshot = EVACUATION_CENTERS.map((center) => {
    const override = map[center.id];
    if (!override) return center;
    return {
      ...center,
      coverageArea: override.coverageArea ?? center.coverageArea,
      capacity: override.capacity ?? center.capacity,
      evacuees: override.evacuees ?? center.evacuees,
      isFull: override.isFull ?? center.isFull,
    };
  });
  return cachedSnapshot;
}

function writeOverrides(map: OverridesMap) {
  const raw = JSON.stringify(map);
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    // Storage can be unavailable; update in-memory cache for this session.
  }
  cachedRaw = undefined;
  window.dispatchEvent(new Event(CHANGE));
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) {
      cachedRaw = undefined;
      onChange();
    }
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(CHANGE, onChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CHANGE, onChange);
  };
}

/** Toggle a center between Full and Available (admin-only action). */
export function toggleEvacuationCenterFull(id: string) {
  const { map } = readOverrides();
  const current = getSnapshot().find((c) => c.id === id);
  if (!current) return;
  const nextFull = !current.isFull;
  writeOverrides({
    ...map,
    [id]: {
      ...map[id],
      isFull: nextFull,
    },
  });
}

/** Update evacuees, capacity, coverage area, or full status for a center (admin-only action). */
export function updateEvacuationCenter(
  id: string,
  patch: { coverageArea?: string; capacity?: number; evacuees?: number; isFull?: boolean },
) {
  const { map } = readOverrides();
  const current = getSnapshot().find((c) => c.id === id);
  if (!current) return;

  const nextCapacity = patch.capacity !== undefined ? Math.max(1, Math.floor(patch.capacity)) : current.capacity;
  const nextEvacuees = patch.evacuees !== undefined ? Math.max(0, Math.floor(patch.evacuees)) : current.evacuees;
  const nextFull =
    patch.isFull !== undefined
      ? patch.isFull
      : patch.evacuees !== undefined || patch.capacity !== undefined
        ? nextEvacuees >= nextCapacity
        : current.isFull;

  writeOverrides({
    ...map,
    [id]: {
      ...map[id],
      ...(patch.coverageArea !== undefined ? { coverageArea: patch.coverageArea } : {}),
      capacity: nextCapacity,
      evacuees: nextEvacuees,
      isFull: nextFull,
    },
  });
}

export function useEvacuationCenters(): readonly EvacuationCenter[] {
  return useSyncExternalStore(subscribe, getSnapshot, () => EVACUATION_CENTERS);
}

/**
 * Merges static coverage metadata and live admin capacity/full overrides onto backend-routed centers.
 * Keeps Dijkstra distances/paths from Java while reflecting admin updates immediately.
 */
export function useWithEvacuationCenterRecords(routedCenters: readonly RoutedCenter[]): RoutedCenter[] {
  const records = useEvacuationCenters();
  return useMemo(() => {
    const byId = new Map(records.map((record) => [record.id, record]));
    return routedCenters.map((center) => {
      const record = byId.get(center.id);
      if (!record) {
        return {
          ...center,
          coverageArea: center.coverageArea ?? center.address,
          coveragePolygon: center.coveragePolygon ?? [],
          capacity: center.capacity ?? 100,
          evacuees: center.evacuees ?? 0,
          isFull: center.isFull ?? false,
        };
      }
      return {
        ...center,
        coverageArea: record.coverageArea,
        coveragePolygon: record.coveragePolygon,
        capacity: record.capacity,
        evacuees: record.evacuees,
        isFull: record.isFull,
      };
    });
  }, [routedCenters, records]);
}
