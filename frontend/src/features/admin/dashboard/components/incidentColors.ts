import type { IncidentType } from '../../../../data/admin/dashboard';

/** Incident type label and color, shared by the chip and the collapsed bar. */
export const INCIDENT_TYPE: Record<IncidentType, { label: string; bg: string }> = {
  crime: { label: 'Crime', bg: 'bg-success' },
  fire: { label: 'Fire', bg: 'bg-exit' },
  flooding: { label: 'Flooding', bg: 'bg-primary' },
};
