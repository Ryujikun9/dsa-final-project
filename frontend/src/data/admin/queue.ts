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
}

export const HOUSEHOLD_REQUESTS: readonly HouseholdRequest[] = [
  { id: 1, referenceNo: '2025-01-03492', representative: 'Maria Santos', priority: 'high', queueNo: 'Q01', submittedAt: '2026-12-09T08:15', distributionDate: 'December 10, 2026', distributionSlot: '9 - 10AM', status: 'unclaimed' },
  { id: 2, referenceNo: '2025-01-03492', representative: 'Juan Dela Cruz', priority: 'high', queueNo: 'Q02', submittedAt: '2026-12-09T08:17', distributionDate: 'December 10, 2026', distributionSlot: '9 - 10AM', status: 'unclaimed' },
  { id: 3, referenceNo: '2025-01-03492', representative: 'Ana Reyes', priority: 'mid', queueNo: 'Q03', submittedAt: '2026-12-09T08:20', distributionDate: 'December 10, 2026', distributionSlot: '10 - 11AM', status: 'claimed' },
  { id: 4, referenceNo: '2025-01-03492', representative: 'Pedro Cruz', priority: 'mid', queueNo: 'Q04', submittedAt: '2026-12-09T08:22', distributionDate: 'December 10, 2026', distributionSlot: '10 - 11AM', status: 'claimed' },
  { id: 5, referenceNo: '2025-01-03492', representative: 'Liza Garcia', priority: 'low', queueNo: 'Q05', submittedAt: '2026-12-09T08:25', distributionDate: 'December 10, 2026', distributionSlot: '11 - 12PM', status: 'unclaimed' },
  { id: 6, referenceNo: '2025-01-03492', representative: 'Jose Lopez', priority: 'low', queueNo: 'Q06', submittedAt: '2026-12-09T08:30', distributionDate: 'December 10, 2026', distributionSlot: '11 - 12PM', status: 'unclaimed' },
];
