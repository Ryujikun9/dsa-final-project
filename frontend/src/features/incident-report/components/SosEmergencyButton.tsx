import { useState } from 'react';
import { triggerSosIncident } from '../../../services/api';
import { useIncidentReportForm } from '../IncidentReportLayout';
import type { IncidentResponseDto } from '../types';
import { SubmittedReportModal } from './SubmittedReportModal';

/**
 * Quick SOS trigger in the Incident Report page header. Not in the Figma frames: kept from the earlier flow.
 * New Report and Track Status now live in the top nav's "Incident Report" menu.
 */
export function SosEmergencyButton() {
  const { form, refreshSummary } = useIncidentReportForm();
  const [sosSubmitting, setSosSubmitting] = useState(false);
  const [sosError, setSosError] = useState<string | null>(null);
  const [sosCreated, setSosCreated] = useState<IncidentResponseDto | null>(null);

  const handleSos = async () => {
    if (sosSubmitting) return;
    setSosSubmitting(true);
    setSosError(null);
    try {
      const created = await triggerSosIncident({
        category: form.category ? form.category.toUpperCase() : 'RESCUE',
        description: form.description.trim() || 'SOS Emergency Button triggered by user.',
        reporterName: form.reporterName.trim() || undefined,
        reporterAffiliation: form.reporterAffiliation.trim() || undefined,
        reporterContact: form.reporterContact.trim() || undefined,
        keepConfidential: form.keepConfidential,
        latitude: form.latitude ?? undefined,
        longitude: form.longitude ?? undefined,
        gpsAccuracyMeters: form.gpsAccuracyMeters ?? undefined,
        locationText: form.locationText.trim() || undefined,
        authoritiesNotified: form.authoritiesNotified,
      });
      setSosCreated(created);
      await refreshSummary();
    } catch (err) {
      setSosError(err instanceof Error ? err.message : 'Failed to send SOS alert.');
    } finally {
      setSosSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-3">
        {sosError && <span className="text-sm font-semibold text-exit">{sosError}</span>}
        <button
          type="button"
          onClick={() => void handleSos()}
          disabled={sosSubmitting}
          className="flex h-10 cursor-pointer items-center gap-2 rounded-pill bg-exit px-5 text-base font-extrabold text-white shadow-raised transition hover:brightness-110 disabled:opacity-60"
        >
          <span className="size-2.5 rounded-full bg-white" />
          {sosSubmitting ? 'Sending SOS...' : 'SOS Emergency'}
        </button>
      </div>
      {sosCreated && (
        <SubmittedReportModal
          priority="critical"
          report={sosCreated}
          onClose={() => setSosCreated(null)}
        />
      )}
    </>
  );
}
