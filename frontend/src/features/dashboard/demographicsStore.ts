import { useEffect, useSyncExternalStore } from 'react';
import {
  SAMPLE_DEMOGRAPHICS,
  buildDemographicsData,
  formatAsOf,
  type DemographicsData,
} from '../../data/demographics';
import { fetchDemographicSummary } from '../../services/demographics';

/**
 * - loading: first request in flight (sample numbers shown meanwhile).
 * - live: numbers come from the backend.
 * - sample: the backend couldn't be reached, so the sample numbers stay up.
 */
export type DemographicsSource = 'loading' | 'live' | 'sample';

export interface DemographicsState {
  data: DemographicsData;
  source: DemographicsSource;
  /** Number of purok records behind the live numbers. */
  purokCount: number;
}

/**
 * One shared copy of the barangay totals, so the dashboard cards, the chart and the admin
 * editor all show the same numbers and update together after an add or edit.
 */
let state: DemographicsState = { data: SAMPLE_DEMOGRAPHICS, source: 'loading', purokCount: 0 };
let inFlight: Promise<void> | null = null;
let loadedOnce = false;
const listeners = new Set<() => void>();

function setState(next: DemographicsState) {
  state = next;
  listeners.forEach((listener) => listener());
}

/** Fetches the totals again. Call after creating, editing or deleting a record. */
export function refreshDemographics(): Promise<void> {
  inFlight ??= fetchDemographicSummary()
    .then((summary) => {
      setState({
        data: buildDemographicsData(summary, formatAsOf(summary.asOf)),
        source: 'live',
        purokCount: summary.purokCount,
      });
    })
    .catch(() => {
      // Keep the last live numbers if we had them; otherwise fall back to the sample.
      if (state.source !== 'live') setState({ ...state, source: 'sample' });
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getSnapshot = () => state;

export function useDemographics(): DemographicsState {
  useEffect(() => {
    if (!loadedOnce) {
      loadedOnce = true;
      void refreshDemographics();
    }
  }, []);
  return useSyncExternalStore(subscribe, getSnapshot);
}
