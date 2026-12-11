import { useCallback, useEffect, useState } from 'react';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import type { DateFilter, IncidentReportDetail, ReviewStatus } from '../../../data/admin/incidentReports';
import { REPORT_PARAM } from '../../../routes';
import {
  buildApiAssetUrl,
  getIncidentByIdentifier,
  listIncidents,
  subscribeToIncidentChanges,
  updateIncidentStatus,
} from '../../../services/api';
import type { IncidentTicket, TicketPriority, TicketStatus } from '../../../types/dashboard';
import type { IncidentCategory, IncidentResponseDto } from '../../incident-report/types';
import { TicketCard } from '../../incident-report/track/TicketCard';
import { ReportFilterBar, type ReportFilters } from './components/ReportFilterBar';
import { ReportReviewModal } from './components/ReportReviewModal';
import type { ReviewDecisionValues } from './components/ReviewDecisionFooter';
import type { ReviewDecisionValues } from './components/ReviewDecisionFooter';
import { ViewReportButton } from './components/ViewReportButton';

const NO_FILTERS: ReportFilters = { search: '', status: 'all', priority: 'all', date: 'all' };

function toReviewStatus(status: string): ReviewStatus {
  switch (status.toUpperCase()) {
    case 'VERIFIED':
      return 'verified';
    case 'DISPATCHED':
      return 'dispatched';
    case 'IN_PROGRESS':
      return 'ongoing';
    case 'RESOLVED':
    case 'CLOSED':
      return 'resolved';
    case 'REJECTED':
    case 'DUPLICATE':
      return 'rejected';
    default:
      return 'pending';
  }
}

function toBackendStatus(status: ReviewStatus): string {
  switch (status) {
    case 'verified':
      return 'VERIFIED';
    case 'dispatched':
      return 'DISPATCHED';
    case 'ongoing':
      return 'IN_PROGRESS';
    case 'resolved':
      return 'RESOLVED';
    case 'rejected':
      return 'REJECTED';
    default:
      return 'PENDING';
  }
}

function toIncidentCategory(category: string): IncidentCategory {
  const lower = category.toLowerCase();
  if (
    lower === 'fire' ||
    lower === 'crime' ||
    lower === 'medical' ||
    lower === 'rescue' ||
    lower === 'utility' ||
    lower === 'other'
  ) {
    return lower;
  }
  if (lower === 'flooding' || lower === 'landslide') return 'rescue';
  return 'other';
}

function formatCategoryLabel(category: string): string {
  const lower = category.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

function formatDateTime(iso: string | null): string {
  if (!iso) return 'Not specified';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatShortTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function mapDtoToTicket(dto: IncidentResponseDto): IncidentTicket {
  return {
    id: dto.referenceNumber,
    priority: (dto.priority?.toLowerCase() || 'medium') as TicketPriority,
    category: formatCategoryLabel(dto.category || 'OTHER'),
    location: dto.locationText || `GPS (${dto.latitude.toFixed(4)}, ${dto.longitude.toFixed(4)})`,
    status: (dto.status?.toLowerCase() || 'pending') as TicketStatus,
    summary: dto.description,
    responseUnit: dto.assignedResponseUnit || 'Pending Assignment',
    authoritiesNotified:
      dto.authoritiesNotifiedDetail || (dto.authoritiesNotified ? 'Yes (Police / 911 / BFP)' : 'No (Handled by Barangay Desk)'),
    dispatchUpdate: dto.dispatchUpdate || dto.slaTarget || 'Awaiting dispatch',
    reportedAt: formatDateTime(dto.reportedAt),
    reportedBy: dto.reporterName || (dto.keepConfidential ? 'Confidential Reporter' : 'Unknown Reporter'),
    queueingNumber: dto.queueingNumber,
    slaTarget: dto.slaTarget,
    timeline: dto.timeline,
    evidenceFiles: dto.evidenceFiles,
  };
}

function mapDtoToDetail(dto: IncidentResponseDto): IncidentReportDetail {
  const primaryEvidence = dto.evidenceFiles?.[0];
  const isVideo = primaryEvidence?.contentType?.startsWith('video/');
  const extraNotes: string[] = [];
  if (dto.visibleHazards) extraNotes.push(`Visible Hazards: ${dto.visibleHazards}`);
  if (dto.estimatedAffectedPeople !== null) {
    extraNotes.push(`Estimated Affected People: ${dto.estimatedAffectedPeople}`);
  }
  const fullDescription = extraNotes.length > 0 ? `${dto.description}\n\n${extraNotes.join(' • ')}` : dto.description;

  return {
    submittedAt: formatDateTime(dto.reportedAt),
    reporter: {
      name: dto.reporterName || 'Unknown Reporter',
      role: dto.reporterAffiliation || 'Barangay Resident',
      mobile: dto.reporterContact || 'No contact provided',
    },
    privacy: dto.keepConfidential ? 'Confidential (hidden from public logs)' : 'Publicly visible on community logs',
    category: toIncidentCategory(dto.category || 'OTHER'),
    location: dto.locationText || `GPS (${dto.latitude.toFixed(5)}, ${dto.longitude.toFixed(5)})`,
    observedAt: formatDateTime(dto.observedAt ?? dto.reportedAt),
    authorities: dto.authoritiesNotified ? dto.authoritiesNotifiedDetail || 'YES — Authorities Notified' : null,
    hazards: dto.hazardTags ?? [],
    description: fullDescription,
    evidence: primaryEvidence
      ? {
          fileName: primaryEvidence.fileName,
          meta: `${formatFileSize(primaryEvidence.fileSizeBytes)} • ${isVideo ? 'Video' : 'Photo'} • ${formatShortTime(primaryEvidence.uploadedAt)}`,
          image: buildApiAssetUrl(primaryEvidence.downloadUrl),
          contentType: primaryEvidence.contentType,
        }
      : null,
    activity:
      dto.timeline.length > 0
        ? dto.timeline.map((item) => ({
            time: formatShortTime(item.createdAt),
            text: item.note,
          }))
        : [{ time: formatShortTime(dto.reportedAt), text: 'Incident report submitted.' }],
    decision: toReviewStatus(dto.status),
    responseUnit: dto.assignedResponseUnit ?? '',
    remarks: dto.dispatchUpdate ?? dto.adminNotes ?? '',
  };
}

function matchesDate(reportedIso: string, date: DateFilter): boolean {
  if (date === 'all') return true;
  const parsed = new Date(reportedIso);
  if (Number.isNaN(parsed.getTime())) return true;
  const now = new Date();
  const sameDay =
    parsed.getFullYear() === now.getFullYear() &&
    parsed.getMonth() === now.getMonth() &&
    parsed.getDate() === now.getDate();
  if (date === 'today') return sameDay;
  if (date === 'last24') return now.getTime() - parsed.getTime() <= 24 * 60 * 60 * 1000;
  return !sameDay;
}

function matches(dto: IncidentResponseDto, { search, status, priority, date }: ReportFilters): boolean {
  const query = search.trim().toLowerCase();
  const reviewStatus = toReviewStatus(dto.status);
  return (
    (status === 'all' || reviewStatus === status) &&
    (priority === 'all' || dto.priority.toLowerCase() === priority) &&
    matchesDate(dto.reportedAt, date) &&
    (!query ||
      dto.referenceNumber.toLowerCase().includes(query) ||
      dto.queueingNumber.toLowerCase().includes(query) ||
      (dto.locationText ?? '').toLowerCase().includes(query) ||
      (dto.reporterName ?? '').toLowerCase().includes(query) ||
      dto.description.toLowerCase().includes(query))
  );
}

/**
 * Admin Incident Report (Figma 1503:9189), live-connected to /api/incidents?view=admin:
 * filter bar over live ticket cards, with View Report opening ReportReviewModal to edit
 * decision/status, Assigned Response Unit, and Remarks and persist them on Finish.
 */
export function AdminIncidentReportPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [reports, setReports] = useState<IncidentResponseDto[]>([]);
  const [selectedReport, setSelectedReport] = useState<IncidentResponseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [reports, setReports] = useState<IncidentResponseDto[]>([]);
  const [selectedReport, setSelectedReport] = useState<IncidentResponseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const openId = searchParams.get(REPORT_PARAM);

  const loadReports = useCallback(async () => {
    try {
      const data = await listIncidents({ view: 'admin' });
      setReports(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load incident reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadReports();
    }, 0);
    const unsubscribe = subscribeToIncidentChanges(() => {
      void loadReports();
    });
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [loadReports]);

  useEffect(() => {
    if (!openId) {
      return;
    }
    const matched = reports.find((item) => item.referenceNumber.toLowerCase() === openId.toLowerCase());
    if (matched) {
      return;
    }
    let active = true;
    void (async () => {
      try {
        const fetched = await getIncidentByIdentifier(openId, 'admin');
        if (active) setSelectedReport(fetched);
      } catch {
        // Ignore if ticket doesn't exist
      }
    })();
    return () => {
      active = false;
    };
  }, [openId, reports]);

  const activeModalReport = openId
    ? reports.find((item) => item.referenceNumber.toLowerCase() === openId.toLowerCase()) ??
      (selectedReport?.referenceNumber.toLowerCase() === openId.toLowerCase() ? selectedReport : null)
    : null;

  const shown = reports.filter((item) => matches(item, filters));
  const open = (id: string) => {
    setSaveError(null);
    setSearchParams({ [REPORT_PARAM]: id });
  };
  const close = () => {
    setSaveError(null);
    setSearchParams({}, { replace: true });
  };

  const handleFinishReview = async (values: ReviewDecisionValues) => {
    if (!activeModalReport || saving) return;
    setSaving(true);
    setSaveError(null);
    try {
      const backendStatus = toBackendStatus(values.decision);
      const unit = values.responseUnit.trim();
      const remarks = values.remarks.trim();
      const noteParts = [`Status set to ${backendStatus}`];
      if (unit) noteParts.push(`Assigned: ${unit}`);
      if (remarks) noteParts.push(remarks);

      const updated = await updateIncidentStatus(activeModalReport.referenceNumber, {
        status: backendStatus,
        assignedResponseUnit: unit,
        dispatchUpdate: remarks,
        adminNotes: remarks,
        note: noteParts.join(' — '),
        actor: 'Barangay Action Center',
      });

      setReports((prev) =>
        prev.some((item) => item.referenceNumber === updated.referenceNumber)
          ? prev.map((item) => (item.referenceNumber === updated.referenceNumber ? updated : item))
          : [updated, ...prev],
      );
      setSelectedReport(updated);
      close();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save review changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-labelledby="admin-tickets-title" className="pt-15.5 pr-24.5 pb-13.25 pl-25.5">
      <header className="flex items-end justify-between">
        <div className="flex flex-col gap-1.75">
          <h1 id="admin-tickets-title" className="text-step-title font-bold text-navy">
            Active &amp; Recent Incident Tickets
          </h1>
          <p className="text-xl leading-normal text-ticket-ink">Live dispatch updates from Barangay Action Center</p>
        </div>
        <p className="flex h-8.5 items-center rounded-pill bg-showing px-4.5 text-base font-medium text-ticket-ink tabular-nums">
          Showing {shown.length} of {reports.length} reports
        <p className="flex h-8.5 items-center rounded-pill bg-showing px-4.5 text-base font-medium text-ticket-ink tabular-nums">
          Showing {shown.length} of {reports.length} reports
        </p>
      </header>
      <ReportFilterBar filters={filters} onChange={setFilters} />
      <div className="mt-4.75 flex flex-col gap-7.25">
        {loading && shown.length === 0 ? (
        {loading && shown.length === 0 ? (
          <p className="rounded-search bg-card py-10 text-center text-xl text-ticket-ink shadow-raised">
            Loading incident reports...
          </p>
        ) : error ? (
          <p role="alert" className="rounded-search bg-card py-10 text-center text-xl text-exit shadow-raised">
            {error}
          </p>
        ) : (
          <>
            {shown.map((item) => {
              const ticket = mapDtoToTicket(item);
              return (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  action={<ViewReportButton onClick={() => open(ticket.id)} />}
                />
              );
            })}
            {shown.length === 0 && (
              <p className="rounded-search bg-card py-10 text-center text-xl text-ticket-ink shadow-raised">
                {reports.length === 0 ? 'No incident reports have been submitted yet.' : 'No reports match these filters.'}
              </p>
            )}
          </>
        )}
      </div>
      {activeModalReport && (
        <ReportReviewModal
          ticket={mapDtoToTicket(activeModalReport)}
          detail={mapDtoToDetail(activeModalReport)}
          saving={saving}
          saveError={saveError}
          onFinish={handleFinishReview}
          onClose={close}
        />
      )}
    </section>
  );
}
