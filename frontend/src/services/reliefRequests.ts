import { ApiError, apiFetch } from './api';

/** Reference numbers look like 01-00245-2025 (made by ReliefRequestService.generateReferenceNumber). */
export const REFERENCE_PATTERN = /^\d{2}-\d{5}-\d{4}$/;
export const REFERENCE_EXAMPLE = '01-00245-2025';

/** One relief request as GET /api/relief-requests/reference/{ref} returns it. */
export interface ReferenceSearchResult {
  referenceNumber: string;
  /** LOW, MEDIUM or HIGH. */
  priorityLevel: string;
  /** UNCLAIMED or CLAIMED. */
  claimStatus: string;
  queueNumber: number | null;
  /** "2026-11-20", the distribution day. */
  distributionDate: string | null;
  /** ISO time the request was submitted. */
  submittedAt: string | null;
}

/** Trims spaces so " 01-00245-2025 " still matches. */
export const normalizeReference = (value: string) => value.trim();

export const isValidReference = (value: string) => REFERENCE_PATTERN.test(normalizeReference(value));

/** Looks up a request by reference number. Resolves to null when no request has that number. */
export async function searchByReference(reference: string, signal?: AbortSignal): Promise<ReferenceSearchResult | null> {
  try {
    return await apiFetch<ReferenceSearchResult>(
      `/relief-requests/reference/${encodeURIComponent(normalizeReference(reference))}`,
      { method: 'GET', signal },
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
