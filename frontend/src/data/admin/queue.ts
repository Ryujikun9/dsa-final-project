import pwdIdImage from '../../assets/admin/queue/id-pwd.png';
import seniorIdImage from '../../assets/admin/queue/id-senior.png';

/** Mock data for the Admin Queue page, Relief Goods Distribution (Figma 895:5101 and 1771:9323). */

export type QueuePriority = 'high' | 'mid' | 'low';
export type ClaimStatus = 'claimed' | 'unclaimed';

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

