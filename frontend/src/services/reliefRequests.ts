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

/* ------------------------------------------------------------------ */
/* Submit a relief request (Request Relief Goods / Queue Number form)  */
/* ------------------------------------------------------------------ */

/** Backend form field for each vulnerability's ID upload. */
export const VULNERABILITY_FILE_FIELD = {
  pwd: 'pwdId',
  senior: 'seniorCitizenId',
  'single-parent': 'singleParentId',
  pregnant: 'pregnancyRecord',
} as const;

/** Backend flag for each vulnerability checkbox. */
const VULNERABILITY_FLAG = {
  pwd: 'pwd',
  senior: 'seniorCitizen',
  'single-parent': 'singleParent',
  pregnant: 'pregnantOrLactating',
} as const;

export type VulnerabilityKey = keyof typeof VULNERABILITY_FLAG;

export interface ReliefRequestForm {
  fullName: string;
  age: string;
  contactNumber: string;
  householdSize: string;
  vulnerabilities: ReadonlySet<VulnerabilityKey>;
  validId: File | null;
  /** ID file for each ticked vulnerability. */
  vulnerabilityFiles: Partial<Record<VulnerabilityKey, File>>;
}

/** What POST /api/relief-requests returns after saving. */
export interface SubmitResult {
  referenceNumber: string;
  queueNumber: number;
  /** LOW, MEDIUM or HIGH (from the number of vulnerabilities). */
  priorityLevel: string;
}

/** Thrown when the backend rejects the form; `fieldErrors` uses the backend field names. */
export class SubmitError extends Error {
  readonly fieldErrors: Record<string, string>;

  constructor(message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'SubmitError';
    this.fieldErrors = fieldErrors;
  }
}

export async function submitReliefRequest(form: ReliefRequestForm): Promise<SubmitResult> {
  const data = new FormData();
  data.append('fullName', form.fullName.trim());
  data.append('age', form.age.trim());
  data.append('contactNumber', form.contactNumber.trim());
  data.append('householdSize', form.householdSize.trim());
  for (const key of Object.keys(VULNERABILITY_FLAG) as VulnerabilityKey[]) {
    const ticked = form.vulnerabilities.has(key);
    data.append(VULNERABILITY_FLAG[key], String(ticked));
    const file = form.vulnerabilityFiles[key];
    if (ticked && file) data.append(VULNERABILITY_FILE_FIELD[key], file);
  }
  if (form.validId) data.append('validId', form.validId);

  try {
    return await apiFetch<SubmitResult>('/relief-requests', { method: 'POST', body: data });
  } catch (error) {
    if (error instanceof ApiError) {
      const body = (error.body ?? {}) as { message?: string; errors?: Record<string, string> };
      throw new SubmitError(body.message ?? 'Your request could not be submitted. Please try again.', body.errors ?? {});
    }
    throw new SubmitError("Couldn't reach the server. Check your connection and try again.");
  }
}

/* ------------------------------------------------------------------ */
/* Public queue                                                        */
/* ------------------------------------------------------------------ */

/** One row as GET /api/relief-requests/public-queue returns it (already in serving order). */
export interface QueueEntryDto {
  referenceNumber: string;
  priorityLevel: string;
  queueNumber: number | null;
  /** "2026-11-20", or null if not set yet. */
  scheduleDate: string | null;
  /** "09:30:00", or null if not set yet. */
  scheduleTime: string | null;
  site: string | null;
}

export async function fetchQueue(signal?: AbortSignal): Promise<QueueEntryDto[]> {
  return apiFetch<QueueEntryDto[]>('/relief-requests/public-queue', { method: 'GET', signal });
}
