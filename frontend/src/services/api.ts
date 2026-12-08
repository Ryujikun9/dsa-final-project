import type {
  IncidentMetadataDto,
  IncidentResponseDto,
  IncidentSummaryDto,
} from '../features/incident-report/types';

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

export interface CreateIncidentPayload {
  category: string;
  priority: string;
  description: string;
  visibleHazards?: string;
  estimatedAffectedPeople?: number;
  reporterName: string;
  reporterAffiliation?: string;
  reporterContact: string;
  keepConfidential: boolean;
  latitude?: number;
  longitude?: number;
  gpsAccuracyMeters?: number;
  locationText: string;
  observedAt?: string;
  authoritiesNotified: boolean;
  authoritiesNotifiedDetail?: string;
  isSos?: boolean;
  hazardTags?: string[];
}

export interface SosIncidentPayload {
  category?: string;
  description?: string;
  reporterName?: string;
  reporterAffiliation?: string;
  reporterContact?: string;
  keepConfidential?: boolean;
  latitude?: number;
  longitude?: number;
  gpsAccuracyMeters?: number;
  locationText?: string;
  authoritiesNotified?: boolean;
}

export interface UpdateIncidentStatusPayload {
  status?: string;
  assignedResponseUnit?: string;
  dispatchUpdate?: string;
  adminNotes?: string;
  note?: string;
  actor?: string;
}

export interface FollowUpPayload {
  message: string;
  reporterName?: string;
  visibleHazards?: string;
  estimatedAffectedPeople?: number;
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
    let parsedMessage = '';
    if (errorText) {
      try {
        const parsed = JSON.parse(errorText) as { message?: string };
        if (parsed.message) parsedMessage = parsed.message;
      } catch {
        parsedMessage = errorText;
      }
    }
    throw new Error(parsedMessage || `API Request failed [${response.status} ${response.statusText}]: ${url}`);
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

export function buildApiAssetUrl(path: string): string {
  const root = BASE_URL.replace(/\/api\/?$/, '').replace(/\/+$/, '');
  return path.startsWith('http') ? path : `${root}${path.startsWith('/') ? '' : '/'}${path}`;
}

export async function createIncident(payload: CreateIncidentPayload, files: File[] = []): Promise<IncidentResponseDto> {
  if (files.length === 0) {
    return apiFetch<IncidentResponseDto>('/incidents', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  const formData = new FormData();
  formData.append('report', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
  for (const file of files) {
    formData.append('files', file);
  }
  return apiFetch<IncidentResponseDto>('/incidents', {
    method: 'POST',
    body: formData,
  });
}

export async function triggerSosIncident(payload: SosIncidentPayload = {}): Promise<IncidentResponseDto> {
  return apiFetch<IncidentResponseDto>('/incidents/sos', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function listIncidents(params: {
  scope?: 'ACTIVE' | 'RESOLVED' | 'ALL';
  status?: string;
  category?: string;
  priority?: string;
  q?: string;
  view?: 'public' | 'admin';
} = {}): Promise<IncidentResponseDto[]> {
  const search = new URLSearchParams();
  if (params.scope) search.set('scope', params.scope);
  if (params.status) search.set('status', params.status);
  if (params.category) search.set('category', params.category);
  if (params.priority) search.set('priority', params.priority);
  if (params.q) search.set('q', params.q);
  if (params.view) search.set('view', params.view);
  const qs = search.toString();
  return apiFetch<IncidentResponseDto[]>(`/incidents${qs ? `?${qs}` : ''}`);
}

export async function getTriageQueue(): Promise<IncidentResponseDto[]> {
  return apiFetch<IncidentResponseDto[]>('/incidents/triage');
}

export async function getIncidentSummary(): Promise<IncidentSummaryDto> {
  return apiFetch<IncidentSummaryDto>('/incidents/summary');
}

export async function getIncidentMetadata(): Promise<IncidentMetadataDto> {
  return apiFetch<IncidentMetadataDto>('/incidents/metadata');
}

export async function getIncidentByIdentifier(
  identifier: string,
  view: 'public' | 'admin' = 'public',
): Promise<IncidentResponseDto> {
  return apiFetch<IncidentResponseDto>(`/incidents/${encodeURIComponent(identifier)}?view=${view}`);
}

export async function addIncidentFollowUp(identifier: string, payload: FollowUpPayload): Promise<IncidentResponseDto> {
  return apiFetch<IncidentResponseDto>(`/incidents/${encodeURIComponent(identifier)}/follow-up`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function uploadIncidentEvidence(identifier: string, files: File[]): Promise<IncidentResponseDto> {
  const formData = new FormData();
  for (const file of files) {
    formData.append('files', file);
  }
  return apiFetch<IncidentResponseDto>(`/incidents/${encodeURIComponent(identifier)}/evidence`, {
    method: 'POST',
    body: formData,
  });
}

export async function updateIncidentStatus(
  identifier: string | number,
  payload: UpdateIncidentStatusPayload,
): Promise<IncidentResponseDto> {
  return apiFetch<IncidentResponseDto>(`/incidents/${encodeURIComponent(String(identifier))}/status`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}
