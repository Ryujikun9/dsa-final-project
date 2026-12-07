import floodPhoto from '../../assets/admin/incident-report/evidence-purok2-flood.jpg';
import type { IncidentCategory } from '../../features/incident-report/types';

/** Admin decision / status options (Figma 1532:12110, the status dropdown). */
export type ReviewStatus = 'pending' | 'dispatched' | 'ongoing' | 'resolved' | 'rejected';

export const REVIEW_STATUSES: readonly { value: ReviewStatus; label: string; dot: string }[] = [
  { value: 'pending', label: 'Pending Review', dot: 'bg-review-pending' },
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
};
