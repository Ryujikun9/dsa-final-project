import type { QueueStatus } from '../types/dashboard';

/** Mock queue status from the After Typhoon banner (Figma 413:568). */
export const QUEUE_STATUS: QueueStatus = {
  line: 'Line 1',
  priority: 'Urgent',
  nowServing: '2025-01-00245',
  upNext: '2025-01-40937',
};

export interface QueueEntry {
  reference: string;
  prioritization: string;
  /** Shown when the row is expanded (Figma 895:4947). */
  scheduleDate: string;
  scheduleTime: string;
  site: string;
  queueNumber: string;
}

/** Rows of the Queue list (Figma 352:282). The design repeats one sample row. */
export const QUEUE_ENTRIES: readonly QueueEntry[] = Array.from({ length: 12 }, () => ({
  reference: '2025-01-03492',
  prioritization: 'Neutral',
  scheduleDate: 'November 20, 2026',
  scheduleTime: '9:30 AM',
  site: 'Brgy. 8 - Baranggay Hall',
  queueNumber: 'ABC - 000 - 001',
}));

/** Placeholder numbers on the "Request Submitted!" popup (Figma 352:221). */
export const REQUEST_SUBMITTED = {
  queueingNumber: 'ABC - 000 - 001',
  referenceNumber: '2025-XX-XXXXX',
} as const;
