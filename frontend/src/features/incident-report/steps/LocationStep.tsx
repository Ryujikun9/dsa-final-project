import { useState } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import pinIcon from '../../../assets/incident-report/pin.png';
import calendarIcon from '../../../assets/incident-report/calendar.png';
import timeIcon from '../../../assets/incident-report/time.png';
import checkIcon from '../../../assets/incident-report/check-circle.svg';
import { TextField } from '../../../components/TextField';
import { useWithBase } from '../../../lib/routeBase';
import { useIncidentReportForm } from '../IncidentReportLayout';
import { AuthoritiesPrompt } from '../components/AuthoritiesPrompt';
import { LocationDetailsCard } from '../components/LocationDetailsCard';
import { SectionHeading } from '../components/SectionHeading';
import { reportStepPath } from '../steps';

/** Step 03.2: Location, Date and Time (flow screen 10, Figma 1:13). */
export function LocationStep() {
  const navigate = useNavigate();
  const withBase = useWithBase();
  const { form, updateForm, gpsStatus, gpsError, repinGps } = useIncidentReportForm();
  const [error, setError] = useState<string | null>(null);

  const handleContinue = () => {
    if (!form.locationText.trim() && (form.latitude === null || form.longitude === null)) {
      setError('Please enter the Purok / landmark or pin your GPS location.');
      return;
    }
    setError(null);
    void navigate(withBase(reportStepPath('3-3')));
  };

  const gpsSummary =
    form.latitude !== null && form.longitude !== null
      ? `GPS: ${form.latitude.toFixed(5)}, ${form.longitude.toFixed(5)}${form.gpsAccuracyMeters !== null ? ` (±${form.gpsAccuracyMeters}m)` : ''}`
      : gpsStatus === 'locating'
        ? 'Acquiring GPS coordinates...'
        : gpsError || 'GPS not pinned';
  const { form, updateForm, gpsStatus, gpsError, repinGps } = useIncidentReportForm();
  const [error, setError] = useState<string | null>(null);

  const handleContinue = () => {
    if (!form.locationText.trim() && (form.latitude === null || form.longitude === null)) {
      setError('Please enter the Purok / landmark or pin your GPS location.');
      return;
    }
    setError(null);
    void navigate(withBase(reportStepPath('3-3')));
  };

  const gpsSummary =
    form.latitude !== null && form.longitude !== null
      ? `GPS: ${form.latitude.toFixed(5)}, ${form.longitude.toFixed(5)}${form.gpsAccuracyMeters !== null ? ` (±${form.gpsAccuracyMeters}m)` : ''}`
      : gpsStatus === 'locating'
        ? 'Acquiring GPS coordinates...'
        : gpsError || 'GPS not pinned';

  return (
    <LocationDetailsCard
      onBack={() => void navigate(withBase(reportStepPath('3-1')))}
      onContinue={handleContinue}
      onContinue={handleContinue}
    >
      <SectionHeading
        title="Location"
        titleClass="text-base"
        aside={
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-placeholder">{gpsSummary}</span>
            <button
              type="button"
              onClick={repinGps}
              className="cursor-pointer rounded-pill border border-primary/40 bg-white px-3 py-0.5 text-xs font-bold text-primary hover:bg-primary/5"
            >
              {gpsStatus === 'locating' ? 'Pinning...' : 'Re-pin GPS'}
            </button>
          </div>
        }
        className="mt-3"
      />
      <div className="mt-2.5 flex flex-col gap-2.5">
        <TextField
          variant="raised"
          boxClass="h-16.5 gap-3.5 rounded-aid pl-4"
          label="Purok / Street / Nearest Landmark"
          required
          icon={pinIcon}
          iconClass="size-8.5"
          placeholder="ex. Purok 5, Rizal Street, Red Gate"
          placeholderClass="text-base"
          value={form.locationText}
          onChange={(value) => {
            setError(null);
            updateForm({ locationText: value });
          }}
        />
        <div className="grid grid-cols-2 gap-6.75">
          <TextField
            variant="raised"
            label="Date Observed"
            icon={calendarIcon}
            iconClass="size-6.75"
            placeholder="ex. November 18, 2026"
            placeholderClass="text-label"
            value={form.dateObserved}
            onChange={(value) => updateForm({ dateObserved: value })}
          />
          <TextField
            variant="raised"
            label="Time Observed"
            icon={timeIcon}
            iconClass="size-6.75"
            placeholder="ex. 8:59 PM"
            placeholderClass="text-label"
            value={form.timeObserved}
            onChange={(value) => updateForm({ timeObserved: value })}
          />
        </div>
        <div className="rounded-slide border border-field-border bg-white px-4 pt-2.5 pb-2 shadow-raised">
          <AuthoritiesPrompt
            notified={form.authoritiesNotified}
            onChange={(authoritiesNotified) => updateForm({ authoritiesNotified })}
          />
          {form.authoritiesNotified && (
            <>
              <hr className="mt-2.5 border-panel-grey" />
              <div className="mt-2">
                <p className="flex h-12.75 items-center gap-2.75 rounded-card bg-notified pl-7 text-label font-bold text-navy shadow-inset-sm">
                  <img src={checkIcon} alt="" className="size-5" />
                  Authority notified — proceeding with Incident Details and Hazards
                </p>
              </div>
            </>
          )}
        </div>
        {error && (
          <p role="alert" className="text-sm font-semibold text-exit">
            {error}
          </p>
        )}
      </div>
      <hr className="mt-4 border-panel-grey" />
    </LocationDetailsCard>
  );
}
