import { apiFetch } from './api';
import type { SponsorDto } from './sponsors';

/** Item as the Manage Sponsors editor sends it. */
export interface SponsorItemInput {
  name: string;
  category: string;
  quantity: number;
  unit: string;
}

export const SPONSOR_CATEGORIES = ['FOOD', 'WATER', 'MEDICAL', 'SHELTER', 'HYGIENE'] as const;

/** Every sponsor with its id, items and logo (same list the public pages use). */
export const fetchSponsorList = (signal?: AbortSignal) => apiFetch<SponsorDto[]>('/sponsors', { method: 'GET', signal });

export const createSponsor = (name: string, description: string) =>
  apiFetch<SponsorDto>('/admin/sponsors', { method: 'POST', body: JSON.stringify({ name, description }) });

export const updateSponsor = (id: number, name: string, description: string) =>
  apiFetch<SponsorDto>(`/admin/sponsors/${id}`, { method: 'PUT', body: JSON.stringify({ name, description }) });

export const deleteSponsor = (id: number) => apiFetch<void>(`/admin/sponsors/${id}`, { method: 'DELETE' });

/** Replaces the sponsor's whole item list. */
export const replaceSponsorItems = (id: number, items: SponsorItemInput[]) =>
  apiFetch<SponsorDto>(`/admin/sponsors/${id}/items`, { method: 'PUT', body: JSON.stringify(items) });

export function uploadSponsorLogo(id: number, file: File) {
  const data = new FormData();
  data.append('file', file);
  return apiFetch<SponsorDto>(`/admin/sponsors/${id}/logo`, { method: 'POST', body: data });
}

export const removeSponsorLogo = (id: number) => apiFetch<SponsorDto>(`/admin/sponsors/${id}/logo`, { method: 'DELETE' });
