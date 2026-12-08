import { apiFetch } from './api';

/** One purok's record, as GET /api/demographics returns it. */
export interface DemographicRecord {
  id: number;
  purokName: string;
  totalPopulation: number;
  seniorCitizens: number;
  pwdCount: number;
  infantsToddlers: number;
  pregnantWomen: number;
  updatedAt: string | null;
}

/** Body of an update. Infants & toddlers isn't edited in the app, so the server keeps its stored value. */
export type DemographicInput = Omit<DemographicRecord, 'id' | 'updatedAt' | 'infantsToddlers'>;

/** Barangay-wide totals, as GET /api/demographics/summary returns them. */
export interface DemographicSummaryResponse {
  purokCount: number;
  totalPopulation: number;
  seniorCitizens: number;
  pwdCount: number;
  infantsToddlers: number;
  pregnantWomen: number;
  asOf: string | null;
}

export const fetchDemographicSummary = () => apiFetch<DemographicSummaryResponse>('/demographics/summary');

export const fetchDemographicRecords = () => apiFetch<DemographicRecord[]>('/demographics');

/** Saves changes to an existing record. Needs a signed-in admin. */
export const updateDemographicRecord = (id: number, input: DemographicInput) =>
  apiFetch<DemographicRecord>(`/demographics/${id}`, { method: 'PUT', body: JSON.stringify(input) });

export { describeApiError } from './api';
