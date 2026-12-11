import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Outlet } from 'react-router';
import { getIncidentSummary, subscribeToIncidentChanges } from '../../services/api';
import { SosEmergencyButton } from './components/SosEmergencyButton';
import type { IncidentFormState } from './types';

function currentDateString(): string {
  return new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function currentTimeString(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

const DRAFT_KEY = 'drrm:incident-report-draft';
// Files can't go into sessionStorage; this keeps them across in-app navigation (e.g. Disaster Safeway and Back).
let draftFiles: File[] = [];

/** The saved draft, if the user left the form mid-way (e.g. to open Disaster Safeway) or reloaded. */
function loadDraft(): IncidentFormState {
  const initial = createInitialFormState();
  try {
    const saved = sessionStorage.getItem(DRAFT_KEY);
    if (saved) return { ...initial, ...(JSON.parse(saved) as Partial<IncidentFormState>), evidenceFiles: draftFiles };
  } catch {
    // Storage blocked or bad JSON: start fresh.
  }
  return initial;
}

function saveDraft(form: IncidentFormState): void {
  draftFiles = form.evidenceFiles;
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...form, evidenceFiles: undefined }));
  } catch {
    // Storage full or blocked: the draft just won't survive a reload.
  }
}

/** Forgets the saved draft; called after a successful submit and on reset. */
export function clearIncidentDraft(): void {
  draftFiles = [];
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // Nothing to clear.
  }
}

function createInitialFormState(): IncidentFormState {
  return {
    firstName: '',
    middleName: '',
    lastName: '',
    suffix: 'None',
    reporterName: '',
    reporterAffiliation: '',
    reporterContact: '',
    keepConfidential: false,
    category: null,
    subCategory: null,
    customIssue: '',
    priority: null,
    authoritiesNotified: false,
    purok: '',
    street: '',
    locationText: '',
    dateObserved: currentDateString(),
    timeObserved: currentTimeString(),
    latitude: null,
    longitude: null,
    gpsAccuracyMeters: null,
    hazardTags: [],
    description: '',
    visibleHazards: '',
    estimatedAffectedPeople: '',
    evidenceFiles: [],
  };
}

interface IncidentReportContextValue {
  form: IncidentFormState;
  updateForm: (patch: Partial<IncidentFormState>) => void;
  resetForm: () => void;
  activeCount: number | null;
  refreshSummary: () => Promise<void>;
  gpsStatus: 'idle' | 'locating' | 'pinned' | 'unavailable';
  gpsError: string | null;
  repinGps: () => void;
}

const IncidentReportContext = createContext<IncidentReportContextValue | null>(null);

export function useOptionalIncidentReportForm(): IncidentReportContextValue | null {
  return useContext(IncidentReportContext);
}

export function useIncidentReportForm(): IncidentReportContextValue {
  const ctx = useContext(IncidentReportContext);
  if (!ctx) {
    throw new Error('useIncidentReportForm must be used within IncidentReportLayout');
  }
  return ctx;
}

/** Shared provider for desktop and mobile Incident Report flows. */
export function IncidentReportProvider({ children }: { children: ReactNode }) {
  const [form, setForm] = useState<IncidentFormState>(loadDraft);
  const [activeCount, setActiveCount] = useState<number | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'locating' | 'pinned' | 'unavailable'>('idle');
  const [gpsError, setGpsError] = useState<string | null>(null);

  const updateForm = useCallback((patch: Partial<IncidentFormState>) => {
    setForm((prev) => {
      const next = { ...prev, ...patch };
      saveDraft(next);
      return next;
    });
  }, []);

  const resetForm = useCallback(() => {
    clearIncidentDraft();
    setForm((prev) => ({
      ...createInitialFormState(),
      latitude: prev.latitude,
      longitude: prev.longitude,
      gpsAccuracyMeters: prev.gpsAccuracyMeters,
    }));
  }, []);

  const refreshSummary = useCallback(async () => {
    try {
      const summary = await getIncidentSummary();
      setActiveCount(summary.activeReports);
    } catch {
      // Keep prior count if backend is unreachable
    }
  }, []);

  const repinGps = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('unavailable');
      setGpsError('Geolocation is not supported by this browser.');
      return;
    }
    setGpsStatus('locating');
    setGpsError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((prev) => ({
          ...prev,
          latitude: Number(position.coords.latitude.toFixed(6)),
          longitude: Number(position.coords.longitude.toFixed(6)),
          gpsAccuracyMeters: Math.round(position.coords.accuracy),
        }));
        setGpsStatus('pinned');
      },
      (err) => {
        setGpsStatus('unavailable');
        setGpsError(err.message || 'Unable to acquire GPS coordinates.');
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 },
    );
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const summary = await getIncidentSummary();
        if (active) setActiveCount(summary.activeReports);
      } catch {
        // Keep prior count if backend is unreachable
      }
    })();
    const unsubscribe = subscribeToIncidentChanges(() => {
      void refreshSummary();
    });
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          if (!active) return;
          setForm((prev) => ({
            ...prev,
            latitude: Number(position.coords.latitude.toFixed(6)),
            longitude: Number(position.coords.longitude.toFixed(6)),
            gpsAccuracyMeters: Math.round(position.coords.accuracy),
          }));
          setGpsStatus('pinned');
        },
        (err) => {
          if (!active) return;
          setGpsStatus('unavailable');
          setGpsError(err.message || 'Unable to acquire GPS coordinates.');
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 },
      );
    }
    return () => {
      active = false;
      unsubscribe();
    };
  }, [refreshSummary]);

  return (
    <IncidentReportContext.Provider
      value={{
        form,
        updateForm,
        resetForm,
        activeCount,
        refreshSummary,
        gpsStatus,
        gpsError,
        repinGps,
      }}
    >
      {children}
    </IncidentReportContext.Provider>
  );
}

/** Page header band under the top nav (Figma 2066:18632). */
function ReportPageHeader() {
  return (
    <header className="flex items-center border border-page-rule bg-white py-5 pr-24.5 pl-17.75">
      <div>
        <h1 className="font-heading text-2xl leading-8 font-semibold text-page-title">INCIDENT REPORT</h1>
        <p className="text-label leading-5 text-page-subtitle">
          Official community reporting portal for hazards, emergencies, and rapid barangay response — Barangay 1,
          Bacacay BDRRMC.
        </p>
      </div>
      <div className="ml-auto">
        <SosEmergencyButton />
      </div>
    </header>
  );
}

/** Shared frame for the report form and Track Status: page header (with SOS) and shared form state. */
export function IncidentReportLayout() {
  return (
    <IncidentReportProvider>
      <div className="pb-8.25">
        <ReportPageHeader />
        <div className="mt-4">
          <Outlet />
        </div>
      </div>
    </IncidentReportProvider>
  );
}
