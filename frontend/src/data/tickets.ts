import type { IncidentTicket } from '../types/dashboard';

/** Ticket cards on Track Status, copied from Figma (Incident Report - Track Status). */
export const INCIDENT_TICKETS: readonly IncidentTicket[] = [
  {
    id: 'BRGY-2026-087',
    priority: 'critical',
    category: 'Rescue',
    location: 'Purok 2',
    status: 'dispatched',
    summary: 'Rising floodwater near gate entrance; 2 stranded commuters assisted.',
    responseUnit: 'BDRRMC Rescue Team Alpha',
    authoritiesNotified: 'Yes (CDRRMO / Rescue)',
    dispatchUpdate: '4 mins away',
    reportedAt: 'Today, 08:56 PM',
    reportedBy: 'Kate A. Rosin',
  },
  {
    id: 'BRGY-2026-084',
    priority: 'medium',
    category: 'Utility',
    location: 'Purok 4, Rizal Street Corner',
    status: 'resolved',
    summary: 'Low-hanging telecommunications wire cleared from main roadway.',
    responseUnit: 'Barangay Maintenance & ALECO Liaison',
    authoritiesNotified: 'No (Handled by Barangay Desk)',
    dispatchUpdate: 'Cleared at 06:40 PM',
    reportedAt: 'Today, 08:56 PM',
    reportedBy: 'Kate A. Rosin',
  },
];
