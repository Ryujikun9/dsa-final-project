import { useSyncExternalStore } from 'react';
import type { VulnerableSector } from './components/AuthFields';
import type { HouseholdMember } from './household';

/**
 * The one place that knows whether someone is logged in.
 *
 * There are no account endpoints on the backend yet, so the session and profile are kept in
 * localStorage. To wire a real backend, replace the bodies of signIn, signOut, saveProfile and
 * changePassword with API calls; the navbar, profile menu and account pages only use the
 * functions and the useSession hook below.
 */

/**
 * A household member as saved. Uploaded ID files can't go in localStorage, so only the file
 * name is kept; the backend would keep the file itself.
 */
export type SavedMember = Omit<HouseholdMember, 'idFile' | 'key'> & { idFileName?: string };

/** Profile fields: the Registration form's personal information and household (the account's own ID uploads are left out). */
export interface Profile {
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  birthday: string;
  /** 'female' or 'male', as on the household member cards; '' until chosen on Edit Profile. */
  sex: string;
  contact: string;
  address: string;
  sectors: VulnerableSector[];
  /** Household members besides the account holder. */
  household: SavedMember[];
}

export interface Session {
  user: Profile;
}

const SESSION_KEY = 'sinag.session';
/** Profiles saved on this browser, by lowercased email, so signing out and in again keeps them. */
const PROFILES_KEY = 'sinag.profiles';

export const emptyProfile = (email = ''): Profile => ({
  firstName: '',
  middleName: '',
  lastName: '',
  email,
  birthday: '',
  sex: '',
  contact: '',
  address: '',
  sectors: [],
  household: [],
});

/** Fills in fields added after a profile was saved (e.g. household), so older saves still load. */
const withDefaults = (profile: Profile): Profile => ({ ...emptyProfile(profile.email), ...profile });

/** Turns a form member into what is saved: the ID file becomes its name and the React key is dropped. */
export function toSavedMember({ idFile, key: _key, ...member }: HouseholdMember, previous?: SavedMember): SavedMember {
  const idFileName = idFile?.name ?? previous?.idFileName;
  return idFileName ? { ...member, idFileName } : member;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or a full quota: the session still lives for this tab.
  }
}

const readSession = (): Session | null => {
  const stored = read<Session | null>(SESSION_KEY, null);
  return stored?.user ? { ...stored, user: withDefaults(stored.user) } : null;
};

let session: Session | null = readSession();
const listeners = new Set<() => void>();

function setSession(next: Session | null) {
  session = next;
  write(SESSION_KEY, next);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Logging in or out in another tab updates this one too.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== SESSION_KEY) return;
    session = readSession();
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

/** The current session, or null when logged out. Re-renders on log in, log out and profile saves. */
export function useSession(): Session | null {
  return useSyncExternalStore(subscribe, () => session);
}

const profileKey = (email: string) => email.trim().toLowerCase();

function storedProfile(email: string): Profile | undefined {
  const profile = read<Record<string, Profile>>(PROFILES_KEY, {})[profileKey(email)];
  return profile ? withDefaults(profile) : undefined;
}

function storeProfile(profile: Profile) {
  const all = read<Record<string, Profile>>(PROFILES_KEY, {});
  write(PROFILES_KEY, { ...all, [profileKey(profile.email)]: profile });
}

/** Called by Registration so the new account's details are there on first sign-in. */
export function rememberProfile(profile: Profile) {
  storeProfile(profile);
}

/** Sign In accepts any filled-in email and password until the backend checks them. */
export function signIn(email: string) {
  const trimmed = email.trim();
  loggedOutOnPurpose = false;
  setSession({ user: storedProfile(trimmed) ?? emptyProfile(trimmed) });
}

/** Set by Log out so the logged-in pages send you Home, not to Sign In, as the session ends. */
let loggedOutOnPurpose = false;

export function signOut() {
  loggedOutOnPurpose = true;
  setSession(null);
}

/** Where a logged-in page sends a visitor who has no session. */
export const signedOutDestination = () => (loggedOutOnPurpose ? 'home' : 'sign-in');

/** Called once the public pages show, so a later visit to a logged-in page asks to sign in again. */
export function clearSignOutDestination() {
  loggedOutOnPurpose = false;
}

/** Saves Edit Profile. Resolves once stored; a backend error would reject with a message. */
export async function saveProfile(profile: Profile): Promise<void> {
  if (!session) throw new Error('You are signed out. Sign in again to save your profile.');
  const previous = session.user.email;
  storeProfile(profile);
  if (profileKey(previous) !== profileKey(profile.email)) {
    const all = read<Record<string, Profile>>(PROFILES_KEY, {});
    delete all[profileKey(previous)];
    write(PROFILES_KEY, all);
  }
  setSession({ ...session, user: profile });
}

/**
 * Account Settings' Change Password. No password is stored in the browser, so the current
 * password can't be checked here; the backend should reject a wrong one with a message.
 */
export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  if (!session) throw new Error('You are signed out. Sign in again to change your password.');
  if (!currentPassword || !newPassword) throw new Error('Fill in every password field.');
}

/** "Juan Dela Cruz", or the email when no name is saved yet. */
export function displayName(user: Profile): string {
  const name = [user.firstName, user.lastName].map((part) => part.trim()).filter(Boolean).join(' ');
  return name || user.email;
}

/** Up to two initials for the avatar. */
export function initials(user: Profile): string {
  const letters = [user.firstName, user.lastName].map((part) => part.trim()[0]).filter(Boolean);
  return (letters.length ? letters.join('') : user.email.trim()[0] ?? '?').toUpperCase();
}
