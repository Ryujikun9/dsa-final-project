import { useState } from 'react';
import { useNavigate } from 'react-router';
import { createIncident } from '../../../services/api';
import { useWithBase } from '../../../lib/routeBase';
import { useIncidentReportForm } from '../IncidentReportLayout';
import { EvidenceDropzone } from '../components/EvidenceDropzone';
import { LocationDetailsCard } from '../components/LocationDetailsCard';
import { SectionHeading } from '../components/SectionHeading';
import { SubmittedReportModal } from '../components/SubmittedReportModal';
import { reportStepPath } from '../steps';
import type { IncidentPriority, IncidentResponseDto } from '../types';

function buildObservedIso(dateText: string, timeText: string): string | undefined {
  const combined = `${dateText} ${timeText}`.trim();
  if (!combined) return undefined;
  const parsed = new Date(combined);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString();
  }
  return undefined;
}

function createSamplePngFile(): File {
  // Valid 1x1 PNG image bytes so backend evidence validation accepts it cleanly
  const pngBytes = new Uint8Array([
    137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1,
    8, 2, 0, 0, 0, 144, 119, 83, 222, 0, 0, 0, 12, 73, 68, 65, 84, 8, 215, 99, 248, 207,
    192, 0, 0, 3, 1, 1, 0, 24, 221, 141, 176, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130,
  ]);
  return new File([pngBytes], 'sample-incident-photo.png', { type: 'image/png' });
}
import type { IncidentPriority, IncidentResponseDto } from '../types';

function buildObservedIso(dateText: string, timeText: string): string | undefined {
  const combined = `${dateText} ${timeText}`.trim();
  if (!combined) return undefined;
  const parsed = new Date(combined);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString();
  }
  return undefined;
}

function createSamplePngFile(): File {
  // Valid 1x1 PNG image bytes so backend evidence validation accepts it cleanly
  const pngBytes = new Uint8Array([
    137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1,
    8, 2, 0, 0, 0, 144, 119, 83, 222, 0, 0, 0, 12, 73, 68, 65, 84, 8, 215, 99, 248, 207,
    192, 0, 0, 3, 1, 1, 0, 24, 221, 141, 176, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130,
  ]);
  return new File([pngBytes], 'sample-incident-photo.png', { type: 'image/png' });
}

/** Step 03.4: Photo / Video Evidence (flow screen 12). Submits report + files to /api/incidents. */
/** Step 03.4: Photo / Video Evidence (flow screen 12). Submits report + files to /api/incidents. */
export function EvidenceStep() {
  const navigate = useNavigate();
  const withBase = useWithBase();
  const { form, updateForm, refreshSummary } = useIncidentReportForm();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedReport, setSubmittedReport] = useState<IncidentResponseDto | null>(null);

  const handleLoadSample = () => {
    const sample = createSamplePngFile();
    updateForm({ evidenceFiles: [...form.evidenceFiles, sample] });
  };

  const handleSubmit = async () => {
    if (submitting) return;
    if (!form.reporterName.trim() || !form.reporterContact.trim()) {
      setError('Reporter details from Step 1 are required before submitting.');
      return;
    }
    if (!form.category || !form.priority) {
      setError('Incident category and priority from Step 2 are required before submitting.');
      return;
    }
    if (!form.locationText.trim() && (form.latitude === null || form.longitude === null)) {
      setError('Incident location from Step 3.2 is required before submitting.');
      return;
    }
    if (!form.description.trim()) {
      setError('Incident description from Step 3.3 is required before submitting.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const affectedCount = form.estimatedAffectedPeople.trim()
        ? Number.parseInt(form.estimatedAffectedPeople.trim(), 10)
        : undefined;

      const created = await createIncident(
        {
          category: form.category.toUpperCase(),
          priority: form.priority.toUpperCase(),
          description: form.description.trim(),
          visibleHazards: form.visibleHazards.trim() || undefined,
          estimatedAffectedPeople: Number.isFinite(affectedCount) ? affectedCount : undefined,
          reporterName: form.reporterName.trim(),
          reporterAffiliation: form.reporterAffiliation.trim() || undefined,
          reporterContact: form.reporterContact.trim(),
          keepConfidential: form.keepConfidential,
          latitude: form.latitude ?? undefined,
          longitude: form.longitude ?? undefined,
          gpsAccuracyMeters: form.gpsAccuracyMeters ?? undefined,
          locationText: form.locationText.trim(),
          observedAt: buildObservedIso(form.dateObserved, form.timeObserved),
          authoritiesNotified: form.authoritiesNotified,
          hazardTags: form.hazardTags,
        },
        form.evidenceFiles,
      );

      setSubmittedReport(created);
      await refreshSummary();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit incident report.');
    } finally {
      setSubmitting(false);
    }
  };

  const modalPriority = (submittedReport?.priority.toLowerCase() ?? form.priority ?? 'critical') as IncidentPriority;

  return (
    <>
      <LocationDetailsCard
        onBack={() => void navigate(withBase(reportStepPath('3-3')))}
        onContinue={() => void handleSubmit()}
        continueLabel={submitting ? 'Submitting...' : 'Submit'}
        continueDisabled={submitting}
      >
        <SectionHeading
          title="Photo / Video Evidence"
          note="(Optional)"
          aside={
            <button
              type="button"
              onClick={handleLoadSample}
              className="cursor-pointer text-sm font-semibold text-primary hover:underline"
            >
              + Load Sample Media
            </button>
          }
          className="mt-5"
        />
        <div className="mt-5.5">
          <EvidenceDropzone
            files={form.evidenceFiles}
            onAddFiles={(incoming) => updateForm({ evidenceFiles: [...form.evidenceFiles, ...incoming] })}
            onRemoveFile={(index) =>
              updateForm({ evidenceFiles: form.evidenceFiles.filter((_, idx) => idx !== index) })
            }
          />
        </div>
        {error && (
          <div role="alert" className="mt-3 flex items-center gap-3 text-sm font-semibold text-exit">
            <span>{error}</span>
            {error.includes('Step ') && (
              <button
                type="button"
                onClick={() => void navigate(withBase(reportStepPath('1')))}
                className="cursor-pointer underline hover:text-primary"
              >
                Go to Step 1
              </button>
            )}
          </div>
        )}
        <hr className="mt-6 border-panel-grey" />
      </LocationDetailsCard>
      {submittedReport && (
        <SubmittedReportModal
          priority={modalPriority}
          report={submittedReport}
          onClose={() => setSubmittedReport(null)}
        />
      )}
    </>
  );
}
