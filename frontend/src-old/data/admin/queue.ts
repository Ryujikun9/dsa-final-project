import pwdIdImage from '../../assets/admin/queue/id-pwd.png';
import seniorIdImage from '../../assets/admin/queue/id-senior.png';

/** Mock data for the Admin Queue page, Relief Goods Distribution (Figma 895:5101 and 1771:9323). */

export type QueuePriority = 'high' | 'mid' | 'low';
export type ClaimStatus = 'claimed' | 'unclaimed';

export const DISTRIBUTION_CONFIG = {
  date: 'Dec. 10, 2026',
  location: 'Barangay Distribution Center',
  capacity: '1,000 Families',
} as const;

export interface ServingSlot {
  queueNo: string;
  referenceNo: string;
  priority: QueuePriority;
}

export const QUEUE_OVERVIEW: { serving: ServingSlot; next: ServingSlot } = {
  serving: { queueNo: 'Q01', referenceNo: '2025-01-03492', priority: 'high' },
  next: { queueNo: 'Q02', referenceNo: '2025-01-03492', priority: 'high' },
};

/** Approved requests per priority (the three colored cards). */
export const PRIORITY_TOTALS: Record<QueuePriority, number> = { high: 245, mid: 320, low: 180 };

/** Counts on the table's filter tabs. */
export const REQUEST_COUNTS = { all: 745, unclaimed: 320, claimed: 425 } as const;

export interface HouseholdRequest {
  id: number;
  referenceNo: string;
  representative: string;
  priority: QueuePriority;
  queueNo: string;
  /** Submission date and time (local), ISO without zone. */
  submittedAt: string;
  /** Distribution day and time slot, shown on two lines. */
  distributionDate: string;
  distributionSlot: string;
  status: ClaimStatus;
  /** Household Details popup (Figma 1851:22089). */
  contact: string;
  address: string;
  vulnerabilities: readonly Vulnerability[];
  /** Uploaded IDs from the backend. Sample rows leave this out and use VULNERABILITY_DOCUMENTS. */
  documents?: readonly UploadedDocument[];
}

export type Vulnerability = 'senior' | 'pwd' | 'single-parent' | 'pregnant';

export interface UploadedDocument {
  name: string;
  /** Image URL. For a PDF this is the file's URL and isPdf is true. */
  image: string;
  size: string;
  /** Set for files uploaded through the request form (served by the backend). */
  isPdf?: boolean;
  /** True for live uploads: shown as "Uploaded" rather than "Verified". */
  live?: boolean;
}

/** The ID uploaded for each declared vulnerability (Figma 1887:11245). */
export const VULNERABILITY_DOCUMENTS: Partial<Record<Vulnerability, UploadedDocument>> = {
  senior: { name: 'Senior Citizen ID', image: seniorIdImage, size: '420 KB' },
  pwd: { name: 'PWD ID', image: pwdIdImage, size: '490 KB' },
};

export const HOUSEHOLD_REQUESTS: readonly HouseholdRequest[] = [
  { id: 1, referenceNo: '2025-01-03492', representative: 'Maria Santos', priority: 'high', queueNo: 'Q01', submittedAt: '2026-12-09T08:15', distributionDate: 'December 10, 2026', distributionSlot: '9 - 10AM', status: 'unclaimed', contact: '+63 912 345 6789', address: 'Block 12, Lot 5, Barangay Poblacion, Ligao City, Albay', vulnerabilities: ['senior', 'pwd'] },
  { id: 2, referenceNo: '2025-01-03492', representative: 'Juan Dela Cruz', priority: 'high', queueNo: 'Q02', submittedAt: '2026-12-09T08:17', distributionDate: 'December 10, 2026', distributionSlot: '9 - 10AM', status: 'unclaimed', contact: '+63 917 222 0145', address: 'Purok 3, Barangay Tuburan, Ligao City, Albay', vulnerabilities: [] },
  { id: 3, referenceNo: '2025-01-03492', representative: 'Ana Reyes', priority: 'mid', queueNo: 'Q03', submittedAt: '2026-12-09T08:20', distributionDate: 'December 10, 2026', distributionSlot: '10 - 11AM', status: 'claimed', contact: '+63 918 554 7720', address: 'Zone 2, Barangay Bonga, Ligao City, Albay', vulnerabilities: [] },
  { id: 4, referenceNo: '2025-01-03492', representative: 'Pedro Cruz', priority: 'mid', queueNo: 'Q04', submittedAt: '2026-12-09T08:22', distributionDate: 'December 10, 2026', distributionSlot: '10 - 11AM', status: 'claimed', contact: '+63 921 310 4488', address: 'Purok 1, Barangay Paulba, Ligao City, Albay', vulnerabilities: [] },
  { id: 5, referenceNo: '2025-01-03492', representative: 'Liza Garcia', priority: 'low', queueNo: 'Q05', submittedAt: '2026-12-09T08:25', distributionDate: 'December 10, 2026', distributionSlot: '11 - 12PM', status: 'unclaimed', contact: '+63 935 608 1123', address: 'Zone 4, Barangay Binatagan, Ligao City, Albay', vulnerabilities: [] },
  { id: 6, referenceNo: '2025-01-03492', representative: 'Jose Lopez', priority: 'low', queueNo: 'Q06', submittedAt: '2026-12-09T08:30', distributionDate: 'December 10, 2026', distributionSlot: '11 - 12PM', status: 'unclaimed', contact: '+63 908 771 9054', address: 'Purok 6, Barangay Guilid, Ligao City, Albay', vulnerabilities: [] },
];
