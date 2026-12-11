import { useSyncExternalStore } from 'react';
import { CENTER_PLANS, EVACUATION_CENTERS } from '../data/evacuation';
import type { CenterPlan, EvacuationSite } from '../types/evacuation';

/**
 * Shared evacuation center records: evacuees, capacity, coverage and the admin's Full mark, on top of
 * the barangay plan in CENTER_PLANS. Only the admin Evacuation Plans screens change them; every
 * evacuation list reads them through useCenterPlans() or useEvacuationCenters().
 * Kept in localStorage so changes reach other views and open tabs.
 */
const KEY = 'evacuation-centers-records-v2';
const CHANGE = 'evacuation-centers-change';

type PlanOverride = Partial<Pick<CenterPlan, 'coverage' | 'capacity' | 'evacuees' | 'isFull'>>;
type OverridesMap = Record<string, PlanOverride>;

let cachedRaw: string | null | undefined;
let cachedPlans: Readonly<Record<string, CenterPlan>> = CENTER_PLANS;

function readOverrides(): { raw: string | null; map: OverridesMap } {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { raw: null, map: {} };
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') return { raw, map: parsed as OverridesMap };
  } catch {
    // Ignore malformed storage or private mode restrictions.
  }
  return { raw: null, map: {} };
}

function getPlans(): Readonly<Record<string, CenterPlan>> {
  const { raw, map } = readOverrides();
  if (raw === cachedRaw) return cachedPlans;
  cachedRaw = raw;
  cachedPlans = Object.fromEntries(
    Object.entries(CENTER_PLANS).map(([id, plan]) => [id, { ...plan, ...map[id] }]),
  );
  return cachedPlans;
}

function writeOverrides(map: OverridesMap) {
  try {
    localStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    // Storage can be unavailable; the change is lost on reload.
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

/** Whether a center counts as Full: marked by an admin, or at capacity. */
export function isPlanFull(plan: CenterPlan): boolean {
  return plan.isFull ?? plan.evacuees >= plan.capacity;
}

/** Toggle a center between Full and Available (admin-only action). */
export function toggleEvacuationCenterFull(id: string) {
  const plan = getPlans()[id];
  if (!plan) return;
  const { map } = readOverrides();
  writeOverrides({ ...map, [id]: { ...map[id], isFull: !isPlanFull(plan) } });
}

/** Update evacuees, capacity or coverage for a center (admin-only action). A new head count clears a manual Full mark. */
export function updateEvacuationCenter(id: string, patch: { coverage?: string; capacity?: number; evacuees?: number }) {
  const plan = getPlans()[id];
  if (!plan) return;
  const { map } = readOverrides();
  const capacity = patch.capacity !== undefined ? Math.max(1, Math.floor(patch.capacity)) : plan.capacity;
  const evacuees = patch.evacuees !== undefined ? Math.max(0, Math.floor(patch.evacuees)) : plan.evacuees;
  const next: PlanOverride = { ...map[id], capacity, evacuees };
  if (patch.coverage !== undefined) next.coverage = patch.coverage;
  if (patch.capacity !== undefined || patch.evacuees !== undefined) delete next.isFull;
  writeOverrides({ ...map, [id]: next });
}

/** Capacity and planning details per center, with the admin's latest changes. */
export function useCenterPlans(): Readonly<Record<string, CenterPlan>> {
  return useSyncExternalStore(subscribe, getPlans, () => CENTER_PLANS);
}

/** A center joined with its current plan, for the compact mobile and admin lists. */
export interface ManagedCenter extends EvacuationSite {
  coverageArea: string;
  capacity: number;
  evacuees: number;
  isFull: boolean;
}

/** Joins centers (static or routed) with their current plans. */
export function withPlans<T extends EvacuationSite>(
  centers: readonly T[],
  plans: Readonly<Record<string, CenterPlan>>,
): (T & ManagedCenter)[] {
  return centers.map((center) => {
    const plan = plans[center.id];
    return {
      ...center,
      coverageArea: plan?.coverage ?? '',
      capacity: plan?.capacity ?? 0,
      evacuees: plan?.evacuees ?? 0,
      isFull: plan ? isPlanFull(plan) : false,
    };
  });
}

/** Every evacuation center with its current capacity, evacuees, coverage and Full status. */
export function useEvacuationCenters(): ManagedCenter[] {
  return withPlans(EVACUATION_CENTERS, useCenterPlans());
}
