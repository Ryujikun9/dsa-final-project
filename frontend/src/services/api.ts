import { clearSession, getSession } from './session';

// Set VITE_API_BASE_URL=/api to go through the Vite proxy (start-local-weather does) or when the
// frontend is served by the backend itself (the Docker image does).
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export interface BackendHealthResponse {
  status: string;
  timestamp?: string;
  [key: string]: unknown;
}

export interface HealthCheckResult {
  isHealthy: boolean;
  status: string;
  details?: unknown;
}

/**
 * Generic fetch wrapper configured with base API URL and standard headers.
 */
export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const normalizedBase = BASE_URL.replace(/\/+$/, '');
  const normalizedEndpoint = endpoint.replace(/^\/+/, '');
  const url = `${normalizedBase}/${normalizedEndpoint}`;

  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }
  // Signed-in admins send their token; the backend ignores it on public endpoints.
  const session = getSession();
  if (session && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${session.token}`);
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // The token was rejected (expired or signed out elsewhere): drop it so the app asks to sign in again.
  if (response.status === 401 && session) {
    clearSession();
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    let message = errorText || url;
    try {
      const parsed = JSON.parse(errorText) as { message?: string; error?: string };
      if (parsed.message) {
        message = parsed.message;
      } else if (parsed.error) {
        message = parsed.error;
      }
    } catch {
      // keep raw errorText if not JSON
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

/**
 * Turns an apiFetch error into the server's own message where it sent one
 * (Spring's error JSON carries it in "message"), else a plain fallback.
 */
export function describeApiError(error: unknown): string {
  if (!(error instanceof Error)) return 'Something went wrong. Please try again.';
  if (error.message.includes('Failed to fetch')) return 'Could not reach the server. Is the backend running?';
  const start = error.message.indexOf('{');
  if (start >= 0) {
    try {
      const parsed = JSON.parse(error.message.slice(start)) as { message?: string };
      if (parsed.message) return parsed.message;
    } catch {
      // Not JSON: fall through to the raw message.
    }
  }
  return error.message;
}

/**
 * Checks backend health by querying GET /health.
 */
export async function checkBackendHealth(): Promise<HealthCheckResult> {
  try {
    const data = await apiFetch<BackendHealthResponse>('/health', {
      method: 'GET',
    });
    return {
      isHealthy: true,
      status: data.status || 'UP',
      details: data,
    };
  } catch (error) {
    return {
      isHealthy: false,
      status: 'DOWN',
      details: error instanceof Error ? error.message : 'Backend unreachable',
    };
  }
}
