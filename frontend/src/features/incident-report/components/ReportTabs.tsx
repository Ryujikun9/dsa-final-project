import { useState } from 'react';
import { useMatch } from 'react-router';
import plusIcon from '../../../assets/incident-report/plus.png';
import clockIcon from '../../../assets/incident-report/clock.png';
import { ROUTES } from '../../../routes';
import { triggerSosIncident } from '../../../services/api';
import { useWithBase } from '../../../lib/routeBase';
import { useIncidentReportForm } from '../IncidentReportLayout';
import { reportStepPath } from '../steps';
import type { IncidentResponseDto } from '../types';
import { ReportTab } from './ReportTab';
import { SubmittedReportModal } from './SubmittedReportModal';

/** New Report / Track Status header with live active ticket count and quick SOS emergency trigger. */
export function ReportTabs() {
  const withBase = useWithBase();
  const onTrackStatus = useMatch(withBase(ROUTES.trackStatus)) !== null;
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
      <nav aria-label="Incident report" className="flex h-17.75 items-center gap-16.5 border-b border-navy/50 pr-24.5 pl-13.25">
        <ReportTab to={withBase(reportStepPath('1'))} current={!onTrackStatus} icon={plusIcon} gapClass="gap-1">
          New Report
        </ReportTab>
        <ReportTab to={withBase(ROUTES.trackStatus)} current={onTrackStatus} icon={clockIcon} gapClass="gap-2">
          Track Status
        </ReportTab>
        {/* Not in the Figma frames: the SOS shortcut from the earlier flow is kept at the right. */}
        <div className="ml-auto flex items-center gap-3">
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
      </nav>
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
