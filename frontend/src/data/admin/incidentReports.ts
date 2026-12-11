import type { IncidentCategory, IncidentResponseDto } from '../../features/incident-report/types';
import type { IncidentTicket, TicketPriority, TicketStatus } from '../../types/dashboard';

/** Admin decision / status options (Figma 1532:12110, the status dropdown). */
export type ReviewStatus = 'pending' | 'verified' | 'dispatched' | 'ongoing' | 'resolved' | 'rejected';

export const REVIEW_STATUSES: readonly { value: ReviewStatus; label: string; dot: string }[] = [
  { value: 'pending', label: 'Pending Review', dot: 'bg-review-pending' },
  { value: 'verified', label: 'Verified', dot: 'bg-primary' },
  { value: 'dispatched', label: 'Dispatched', dot: 'bg-status-dispatched-ink' },
  { value: 'ongoing', label: 'On-Going', dot: 'bg-review-ongoing' },
  { value: 'resolved', label: 'Resolved', dot: 'bg-review-resolved' },
  { value: 'rejected', label: 'Rejected / Invalid', dot: 'bg-review-rejected' },
];

export interface ReportEvidence {
  fileName: string;
  /** "2.4 MB • Photo • 08:52 PM" */
  meta: string;
  image: string;
  contentType?: string;
}

export interface ReportActivity {
  time: string;
  text: string;
}

/** Everything the View report panel shows for one ticket (Figma 1571:11723). */
export interface IncidentReportDetail {
  submittedAt: string;
  reporter: { name: string; role: string; mobile: string };
  privacy: string;
  category: IncidentCategory;
  location: string;
  observedAt: string;
  /** null: authorities were not notified. */
  authorities: string | null;
  hazards: readonly string[];
  description: string;
  evidence: ReportEvidence | null;
  activity: readonly ReportActivity[];
  decision: ReviewStatus;
  responseUnit: string;
  remarks: string;
}

/** One choice in a filter dropdown on the admin Incident Report page. */
export interface ReportFilterOption<T extends string> {
  value: T;
  label: string;
}

export type StatusFilter = 'all' | ReviewStatus;
export type PriorityFilter = 'all' | 'critical' | 'high' | 'medium' | 'low';
export type DateFilter = 'all' | 'today' | 'last24' | 'earlier';

/** Filter dropdowns (Figma 1874:10848 / 1874:10862 / 1874:10870). */
export const STATUS_FILTERS: readonly ReportFilterOption<StatusFilter>[] = [
  { value: 'all', label: 'All Statuses' },
  ...REVIEW_STATUSES.map(({ value, label }) => ({ value, label })),
];

export const PRIORITY_FILTERS: readonly ReportFilterOption<PriorityFilter>[] = [
  { value: 'all', label: 'All Priorities' },
  { value: 'critical', label: 'CRITICAL (P1)' },
  { value: 'high', label: 'HIGH (P2)' },
  { value: 'medium', label: 'MEDIUM (P3)' },
  { value: 'low', label: 'LOW (P4)' },
];

export const DATE_FILTERS: readonly ReportFilterOption<DateFilter>[] = [
  { value: 'all', label: 'All Dates & Times' },
  // The design leaves out the closing parenthesis.
  { value: 'today', label: 'Today (December 08, 2026)' },
  { value: 'last24', label: 'Last 24 Hours' },
  { value: 'earlier', label: 'Earlier / Previous Days' },
];

interface AdminReportFilterState {
  search: string;
  status: StatusFilter;
  priority: PriorityFilter;
  date: DateFilter;
}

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

export function toBackendReviewStatus(status: ReviewStatus): string {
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

export function mapIncidentDtoToTicket(dto: IncidentResponseDto): IncidentTicket {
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

export function mapIncidentDtoToDetail(
  dto: IncidentResponseDto,
  resolveAssetUrl: (path: string) => string,
): IncidentReportDetail {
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
          image: resolveAssetUrl(primaryEvidence.downloadUrl),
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

export function matchesAdminReportFilters(
  dto: IncidentResponseDto,
  { search, status, priority, date }: AdminReportFilterState,
): boolean {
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
