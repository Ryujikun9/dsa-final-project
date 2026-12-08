import { useSyncExternalStore } from 'react';

/**
 * Relief goods banner state. There is no backend yet, so it lives in localStorage and every open tab follows it.
 * - active: the admin turned on the relief goods banner from the Queue page.
 * - requested: a resident has submitted Request Relief Goods since the banner was turned on.
 * TODO(backend): read and write this from the server instead.
 */
const ACTIVE_KEY = 'relief-banner-active';
const REQUESTED_KEY = 'relief-requested';
const CHANGE = 'relief-banner-change';

function readFlag(key: string) {
  try {
    return localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

function writeFlag(key: string, value: boolean) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Storage can be unavailable (private mode); the value then only lasts for this page.
  }
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === ACTIVE_KEY || event.key === REQUESTED_KEY) onChange();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(CHANGE, onChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CHANGE, onChange);
  };
}

/** Turning the banner off ends the distribution, so the next one starts again with Register Now. */
export function setReliefBannerActive(active: boolean) {
  writeFlag(ACTIVE_KEY, active);
  if (!active) writeFlag(REQUESTED_KEY, false);
  window.dispatchEvent(new Event(CHANGE));
}

/** Called when a resident submits Request Relief Goods (desktop or mobile). */
export function markReliefRequested() {
  writeFlag(REQUESTED_KEY, true);
  window.dispatchEvent(new Event(CHANGE));
}

export function useReliefBannerActive() {
  return useSyncExternalStore(subscribe, () => readFlag(ACTIVE_KEY), () => false);
}

export function useReliefRequested() {
  return useSyncExternalStore(subscribe, () => readFlag(REQUESTED_KEY), () => false);
}
