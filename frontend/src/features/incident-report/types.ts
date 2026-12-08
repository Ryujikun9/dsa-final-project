/** Shared types for the multi-step incident report. */

export type IncidentCategory = 'fire' | 'crime' | 'medical' | 'rescue' | 'utility' | 'other';

export type IncidentPriority = 'critical' | 'high' | 'medium' | 'low';

/** Route segment for each form step: /incident-report/<StepId>. */
export type ReportStepId = '1' | '2' | '3-1' | '3-2' | '3-3' | '3-4';

/** Position in the three-part progress bar (03.1 to 03.4 all sit under part 3). */
export type ProgressStage = 1 | 2 | 3;

export interface IncidentEvidenceDto {
  attachmentId: string;
  fileName: string;
  contentType: string;
  fileSizeBytes: number;
  downloadUrl: string;
  uploadedAt: string;
}

export interface IncidentTimelineDto {
  status: string;
  eventType: string;
  note: string;
  actor: string;
  createdAt: string;
}

export interface SuggestedHotlineDto {
  id: string;
  name: string;
  numbers: string;
  appliesTo: string;
}

export interface EmergencyGuidanceDto {
  requiresEmergencyRedirect: boolean;
  emergencyAction: string;
  safewayRedirectPath: string | null;
  advisoryMessage: string | null;
  hotlines: SuggestedHotlineDto[];
}

export interface IncidentResponseDto {
  id: number;
  referenceNumber: string;
  queueingNumber: string;
  category: string;
  priority: string;
  severityScore: number;
  slaTarget: string;
  status: string;
  active: boolean;
  description: string;
  visibleHazards: string | null;
  estimatedAffectedPeople: number | null;
  hazardTags: string[];
  reporterName: string | null;
  reporterAffiliation: string | null;
  reporterContact: string | null;
  keepConfidential: boolean;
  latitude: number;
  longitude: number;
  gpsAccuracyMeters: number | null;
  locationText: string | null;
  observedAt: string | null;
  authoritiesNotified: boolean;
  authoritiesNotifiedDetail: string | null;
  isSos: boolean;
  assignedResponseUnit: string | null;
  dispatchUpdate: string | null;
  adminNotes: string | null;
  reportedAt: string;
  updatedAt: string;
  evidenceFiles: IncidentEvidenceDto[];
  timeline: IncidentTimelineDto[];
  emergencyGuidance: EmergencyGuidanceDto;
}

export interface IncidentSummaryDto {
  totalReports: number;
  activeReports: number;
  resolvedReports: number;
  byCategory: Record<string, number>;
  byPriority: Record<string, number>;
  byStatus: Record<string, number>;
}

export interface IncidentMetadataDto {
  categories: string[];
  priorities: { value: string; label: string; description: string; slaTarget: string }[];
  hazardTags: string[];
  bdrrmcHotline: string;
  suggestedHotlines: SuggestedHotlineDto[];
}

export interface IncidentFormState {
  reporterName: string;
  reporterAffiliation: string;
  reporterContact: string;
  keepConfidential: boolean;
  category: IncidentCategory | null;
  priority: IncidentPriority | null;
  authoritiesNotified: boolean;
  locationText: string;
  dateObserved: string;
  timeObserved: string;
  latitude: number | null;
  longitude: number | null;
  gpsAccuracyMeters: number | null;
  hazardTags: string[];
  description: string;
  visibleHazards: string;
  estimatedAffectedPeople: string;
  evidenceFiles: File[];
}
