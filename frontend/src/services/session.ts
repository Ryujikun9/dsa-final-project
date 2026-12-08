import { useSyncExternalStore } from 'react';

export interface AdminProfile {
  username: string;
  displayName: string;
}

/** What the browser keeps after an admin signs in. */
export interface AdminSession {
  token: string;
  admin: AdminProfile;
  /** ISO time the backend will stop accepting the token. */
  expiresAt: string;
}

const STORAGE_KEY = 'sinag.adminSession';
const listeners = new Set<() => void>();

function isExpired(session: AdminSession): boolean {
  const ends = Date.parse(session.expiresAt);
  return Number.isNaN(ends) || ends <= Date.now();
}

function read(): AdminSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    return parsed?.token && parsed.admin && !isExpired(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

let current: AdminSession | null = null;
let expiryTimer: ReturnType<typeof setTimeout> | undefined;

function emit() {
  listeners.forEach((listener) => listener());
}

/** Signs out automatically when the session runs out while the page is open. */
function setCurrent(session: AdminSession | null) {
  current = session;
  clearTimeout(expiryTimer);
  if (session) {
    // setTimeout can't wait longer than ~24.8 days; sessions are far shorter.
    const wait = Math.min(Date.parse(session.expiresAt) - Date.now(), 2 ** 31 - 1);
    expiryTimer = setTimeout(() => clearSession('expired'), Math.max(wait, 0));
  }
}

setCurrent(read());

export function getSession(): AdminSession | null {
  return current;
}

export function saveSession(session: AdminSession) {
  setCurrent(session);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Private mode or blocked storage: the session still lasts until the tab is closed.
  }
  emit();
}

export type SignOutReason = 'expired' | 'signed-out';
let lastSignOutReason: SignOutReason | null = null;

/** Why the last session ended in this tab, so the sign-in page can say "your session ended". */
export const getSignOutReason = () => lastSignOutReason;

export function clearSession(reason: SignOutReason = 'expired') {
  if (current === null) return;
  lastSignOutReason = reason;
  setCurrent(null);
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clean up.
  }
  emit();
}

// Signing in or out in one tab updates the others.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    setCurrent(read());
    emit();
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The signed-in admin's session, or null. Re-renders on sign-in and sign-out. */
export function useSession(): AdminSession | null {
  return useSyncExternalStore(subscribe, getSession);
}
