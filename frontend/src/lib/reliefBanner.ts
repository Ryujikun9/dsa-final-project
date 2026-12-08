import { useSyncExternalStore } from 'react';

/**
 * Whether the admin turned on the relief goods (Now Serving) banner from the Queue page.
 * There is no backend yet, so the switch lives in localStorage and every open tab follows it.
 * TODO(backend): read and write this from the server instead.
 */
const KEY = 'relief-banner-active';
const CHANGE = 'relief-banner-change';

function read() {
  try {
    return localStorage.getItem(KEY) === 'true';
  } catch {
    return false;
  }
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) onChange();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(CHANGE, onChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CHANGE, onChange);
  };
}

export function setReliefBannerActive(active: boolean) {
  try {
    localStorage.setItem(KEY, String(active));
  } catch {
    // Storage can be unavailable (private mode); the switch then only lasts for this page.
  }
  window.dispatchEvent(new Event(CHANGE));
}

export function useReliefBannerActive() {
  return useSyncExternalStore(subscribe, read, () => false);
}
