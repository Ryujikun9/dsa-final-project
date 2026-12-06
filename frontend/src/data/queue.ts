import dswdLogo from '../assets/queue/sponsor-dswd.png';
import prcLogo from '../assets/queue/sponsor-prc.png';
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

/** Rows of the Queue list (Figma 352:282). The design repeats one sample row; the queue number counts up. */
export const QUEUE_ENTRIES: readonly QueueEntry[] = Array.from({ length: 12 }, (_, index) => ({
  reference: '2025-01-03492',
  prioritization: 'Neutral',
  scheduleDate: 'November 20, 2026',
  scheduleTime: '9:30 AM',
  site: 'Brgy. 8 - Baranggay Hall',
  queueNumber: String(index + 1),
}));

export interface Sponsor {
  name: string;
  logo: string;
  /** Logo box size in the card (Figma 1221:5086 / 1221:5098). */
  logoClass: string;
}

/** Slides of the SPONSORS carousel (Figma Frame 43, 1221:5084). */
export const SPONSORS: readonly Sponsor[] = [
  { name: 'Department of Social Welfare and Development', logo: dswdLogo, logoClass: 'mt-11.5 h-19.5 w-sponsor-logo' },
  { name: 'Philippine Red Cross', logo: prcLogo, logoClass: 'mt-8.5 size-28.5' },
];

/** Message on the "Request Submitted!" popup (Figma 352:221). */
export const REQUEST_SUBMITTED_MESSAGE = ['"We\u2019ve received your request.', 'It is currently subject to approval."'] as const;
