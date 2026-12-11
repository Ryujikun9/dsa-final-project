import { useState, type ReactNode } from 'react';
import { Link, useMatch } from 'react-router';
import plusIcon from '../../../../assets/incident-report/plus.png';
import clockIcon from '../../../../assets/incident-report/clock.png';
import { useIncidentReportForm } from '../../../../features/incident-report/IncidentReportLayout';
import { SubmittedReportModal } from '../../../../features/incident-report/components/SubmittedReportModal';
import { reportStepPath } from '../../../../features/incident-report/steps';
import type { IncidentResponseDto } from '../../../../features/incident-report/types';
import { ROUTES } from '../../../../routes';
import { triggerSosIncident } from '../../../../services/api';

interface TabProps {
  to: string;
  current: boolean;
  icon: string;
  children: ReactNode;
}

function MobileReportTab({ to, current, icon, children }: TabProps) {
  return (
    <Link
      to={to}
      aria-current={current ? 'page' : undefined}
      className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-card text-xs leading-[normal] ${
        current ? 'bg-mobile-tab-active font-bold text-navy' : 'font-medium text-mobile-tab-text'
      }`}
    >
      <img src={icon} alt="" className="size-5.25" />
      <span className="flex items-center gap-1">{children}</span>
    </Link>
  );
}

/** New Report / Track Status tabs under the app bar with live active count and quick SOS trigger. */
export function MobileReportTabs() {
  const onTrackStatus = useMatch(ROUTES.trackStatus) !== null;
  const { form, activeCount, refreshSummary } = useIncidentReportForm();
  const [sosSubmitting, setSosSubmitting] = useState(false);
  const [sosCreated, setSosCreated] = useState<IncidentResponseDto | null>(null);
  const [sosError, setSosError] = useState<string | null>(null);

  const handleSos = async () => {
    if (sosSubmitting) return;
    setSosSubmitting(true);
    setSosError(null);
    try {
      const created = await triggerSosIncident({
        category: form.category ? form.category.toUpperCase() : 'RESCUE',
        description: form.description.trim() || 'SOS Emergency Button triggered by mobile user.',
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
      <nav
        aria-label="Incident report"
        className="flex h-mobile-report-tabs items-center gap-1 border-b border-mobile-tab-border bg-white px-2.25 py-1.5"
      >
        <MobileReportTab to={reportStepPath('1')} current={!onTrackStatus} icon={plusIcon}>
          New Report
        </MobileReportTab>
        <MobileReportTab to={ROUTES.trackStatus} current={onTrackStatus} icon={clockIcon}>
          <span>Track Status</span>
          {activeCount !== null && (
            <span className="rounded-pill bg-primary px-1.5 py-0.5 text-2xs font-extrabold text-white tabular-nums">
              {activeCount}
            </span>
          )}
        </MobileReportTab>
        <button
          type="button"
          onClick={() => void handleSos()}
          disabled={sosSubmitting}
          className="flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-pill bg-exit px-3 text-xs font-extrabold text-white shadow-raised disabled:opacity-60"
        >
          <span className="size-2 rounded-full bg-white" />
          {sosSubmitting ? 'Sending...' : 'SOS'}
        </button>
      </nav>
      {sosError && (
        <p role="alert" className="bg-banner-critical px-4 py-1 text-center text-xs font-semibold text-exit">
          {sosError}
        </p>
      )}
      {sosCreated && (
        <div className="fixed inset-0 z-1000">
          <SubmittedReportModal
            priority="critical"
            report={sosCreated}
            onClose={() => setSosCreated(null)}
            className="zoom-mobile-popup"
          />
        </div>
      )}
    </>
  );
}
