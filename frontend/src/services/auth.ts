import { apiFetch } from './api';
import { clearSession, getSession, saveSession, type AdminProfile, type AdminSession } from './session';

/** Signs in and keeps the session. Throws with the server's message on a wrong password. */
export async function login(username: string, password: string): Promise<AdminSession> {
  const session = await apiFetch<AdminSession>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  saveSession(session);
  return session;
}

/** Ends the session on the server too; signs out locally even if the server can't be reached. */
export async function logout(): Promise<void> {
  if (!getSession()) return;
  try {
    await apiFetch<void>('/auth/logout', { method: 'POST' });
  } catch {
    // The token is dropped below either way.
  } finally {
    clearSession('signed-out');
  }
}

/** Asks the server who the stored token belongs to. A 401 clears the session (see apiFetch). */
export const fetchCurrentAdmin = () => apiFetch<AdminProfile>('/auth/me');
