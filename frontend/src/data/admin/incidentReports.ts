import floodPhoto from '../../assets/admin/incident-report/evidence-purok2-flood.jpg';
import type { IncidentCategory, IncidentResponseDto } from '../../features/incident-report/types';
import type { IncidentTicket, TicketPriority, TicketStatus } from '../../types/dashboard';
import { RECENT_INCIDENTS } from './dashboard';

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

/**
 * Admin-only tickets for the three reports on the admin dashboard's Incidents panel, listed
 * above the public Track Status tickets. Reporter, place and text come from those cards.
 */
export const ADMIN_INCIDENT_TICKETS: readonly IncidentTicket[] = [
  {
    id: 'BRGY-2026-090',
    priority: 'high',
    category: 'Crime',
    location: 'Em’s Barrio, Legazpi City',
    status: 'dispatched',
    summary: 'Wallet snatched by two suspects on a motorcycle; reporter shaken but unhurt.',
    responseUnit: 'Barangay Tanod Patrol 1',
    authoritiesNotified: 'Yes (PNP Bacacay)',
    dispatchUpdate: 'Tanod en route',
    reportedAt: 'Today, 09:10 PM',
    reportedBy: 'Maria Santos',
  },
  {
    id: 'BRGY-2026-089',
    priority: 'critical',
    category: 'Fire',
    location: 'Brgy. 1, Bacacay',
    status: 'dispatched',
    summary: 'Residential fire reported; smoke visible from the main road.',
    responseUnit: 'BFP Bacacay Engine 1',
    authoritiesNotified: 'Yes (BFP)',
    dispatchUpdate: 'On scene',
    reportedAt: 'Today, 08:11 PM',
    reportedBy: 'Santos Maria',
  },
  {
    id: 'BRGY-2026-088',
    priority: 'high',
    category: 'Rescue',
    location: 'Em’s Barrio, Legazpi City',
    status: 'resolved',
    summary: 'Flooded street; family of four moved to the evacuation center.',
    responseUnit: 'BDRRMC Rescue Team Bravo',
    authoritiesNotified: 'Yes (CDRRMO)',
    dispatchUpdate: 'Cleared at 03:30 PM',
    reportedAt: 'Today, 01:11 PM',
    reportedBy: 'Maria Santos Santos',
  },
];

/** "Details From Reporter" of the dashboard card that links to this ticket. */
const reporterText = (ticketId: string) => RECENT_INCIDENTS.find((incident) => incident.ticketId === ticketId)?.details ?? '';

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

/**
 * Report details by ticket id (tickets themselves come from src/data/tickets.ts).
 * BRGY-2026-087 is copied from Figma. Figma has no panel for BRGY-2026-084, so its
 * details are written to match its ticket card.
 */
export const INCIDENT_REPORT_DETAILS: Record<string, IncidentReportDetail> = {
  'BRGY-2026-087': {
    submittedAt: 'Today, 08:56 PM',
    reporter: { name: 'Kate A. Rosin', role: 'Barangay Resident', mobile: '0998-555-0142' },
    privacy: 'Publicly visible on community logs',
    category: 'rescue',
    location: 'Purok 2, near barangay gate entrance',
    observedAt: 'December 7, 2026 at 08:50 PM',
    authorities: 'YES — CDRRMO',
    hazards: ['Trapped Individuals', 'Rising Flood Water'],
    description:
      'Heavy downpour caused rapid runoff near the Purok 2 barangay gate entrance. Floodwater is currently knee-to-waist deep and rising quickly. Two commuters (an elderly woman and a student) are stranded beside the waiting shed and need immediate rescue boat or high-clearance vehicle extraction.',
    evidence: { fileName: 'purok2_gate_flood.jpg', meta: '2.4 MB • Photo • 08:52 PM', image: floodPhoto },
    activity: [
      { time: '08:56 PM', text: 'Citizen report submitted by Kate A. Rosin (Priority 1 - CRITICAL).' },
      { time: '08:58 PM', text: 'Verified via photo evidence; CDRRMO Rescue coordination confirmed.' },
      { time: '09:00 PM', text: 'Status updated to Dispatched — BDRRMC Rescue Team Alpha (4 mins away).' },
    ],
    decision: 'dispatched',
    responseUnit: 'BDRRMC Rescue Team Alpha',
    remarks: '4 mins away',
  },
  'BRGY-2026-084': {
    submittedAt: 'Today, 08:56 PM',
    reporter: { name: 'Kate A. Rosin', role: 'Barangay Resident', mobile: '0998-555-0142' },
    privacy: 'Publicly visible on community logs',
    category: 'utility',
    location: 'Purok 4, Rizal Street Corner',
    observedAt: 'December 7, 2026 at 05:58 PM',
    authorities: null,
    hazards: ['Downed Power Line'],
    description:
      'A low-hanging telecommunications wire is sagging across the main roadway at the Rizal Street corner. Tricycles and pedestrians are passing underneath it. Requesting the barangay maintenance team to clear the road.',
    evidence: null,
    activity: [
      { time: '06:02 PM', text: 'Citizen report submitted by Kate A. Rosin (Priority 3 - MEDIUM).' },
      { time: '06:10 PM', text: 'Barangay Maintenance & ALECO Liaison assigned.' },
      { time: '06:40 PM', text: 'Status updated to Resolved — wire cleared from main roadway.' },
    ],
    decision: 'resolved',
    responseUnit: 'Barangay Maintenance & ALECO Liaison',
    remarks: 'Cleared at 06:40 PM',
  },
  'BRGY-2026-090': {
    submittedAt: 'Today, 09:10 PM',
    reporter: { name: 'Maria Santos', role: 'Barangay Resident', mobile: '0909-090-0909' },
    privacy: 'Publicly visible on community logs',
    category: 'crime',
    location: 'Em’s Barrio, Legazpi City',
    observedAt: 'December 7, 2026 at 09:05 PM',
    authorities: 'YES — PNP',
    hazards: [],
    description: reporterText('BRGY-2026-090'),
    evidence: null,
    activity: [
      { time: '09:10 PM', text: 'Citizen report submitted by Maria Santos (Priority 2 - HIGH).' },
      { time: '09:12 PM', text: 'Status updated to Dispatched — Barangay Tanod Patrol 1; PNP Bacacay informed.' },
    ],
    decision: 'dispatched',
    responseUnit: 'Barangay Tanod Patrol 1',
    remarks: 'Tanod en route',
  },
  'BRGY-2026-089': {
    submittedAt: 'Today, 08:11 PM',
    reporter: { name: 'Santos Maria', role: 'Barangay Resident', mobile: '0909-090-0909' },
    privacy: 'Publicly visible on community logs',
    category: 'fire',
    location: 'Brgy. 1, Bacacay',
    observedAt: 'December 7, 2026 at 08:05 PM',
    authorities: 'YES — BFP',
    hazards: ['Active fire/smoke'],
    description: reporterText('BRGY-2026-089'),
    evidence: null,
    activity: [
      { time: '08:11 PM', text: 'Citizen report submitted by Santos Maria (Priority 1 - CRITICAL).' },
      { time: '08:13 PM', text: 'Status updated to Dispatched — BFP Bacacay Engine 1.' },
      { time: '08:24 PM', text: 'Responders on scene.' },
    ],
    decision: 'dispatched',
    responseUnit: 'BFP Bacacay Engine 1',
    remarks: 'On scene',
  },
  'BRGY-2026-088': {
    submittedAt: 'Today, 01:11 PM',
    reporter: { name: 'Maria Santos Santos', role: 'Barangay Resident', mobile: '0909-090-0909' },
    privacy: 'Publicly visible on community logs',
    category: 'rescue',
    location: 'Em’s Barrio, Legazpi City',
    observedAt: 'December 7, 2026 at 01:00 PM',
    authorities: 'YES — CDRRMO',
    hazards: ['Rising Flood Water'],
    description: reporterText('BRGY-2026-088'),
    evidence: null,
    activity: [
      { time: '01:11 PM', text: 'Citizen report submitted by Maria Santos Santos (Priority 2 - HIGH).' },
      { time: '01:20 PM', text: 'Status updated to Dispatched — BDRRMC Rescue Team Bravo.' },
      { time: '03:30 PM', text: 'Status updated to Resolved — family moved to the evacuation center.' },
    ],
    decision: 'resolved',
    responseUnit: 'BDRRMC Rescue Team Bravo',
    remarks: 'Cleared at 03:30 PM',
  },
};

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

export interface AdminReportFilterState {
  search: string;
  status: StatusFilter;
  priority: PriorityFilter;
  date: DateFilter;
}

export function toReviewStatus(status: string): ReviewStatus {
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
