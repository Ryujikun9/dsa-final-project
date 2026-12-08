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

/** Full URL for a backend path, e.g. apiUrl('/admin/x') -> http://localhost:8080/api/admin/x (for <img src>, links). */
export function apiUrl(path: string): string {
  return `${BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

/** Error from apiFetch that keeps the HTTP status, so callers can tell 404 from other failures. */
export class ApiError extends Error {
  readonly status: number;
  /** Parsed JSON error body from the backend, when it sent one (e.g. { message, errors }). */
  readonly body: unknown;

  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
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

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    let body: unknown;
    try {
      body = errorText ? JSON.parse(errorText) : undefined;
    } catch {
      body = undefined;
    }
    throw new ApiError(
      response.status,
      `API Request failed [${response.status} ${response.statusText}]: ${errorText || url}`,
      body,
    );
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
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
