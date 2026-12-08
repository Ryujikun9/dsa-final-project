/** Shared types for the multi-step incident report. */

export type IncidentCategory = 'fire' | 'crime' | 'medical' | 'rescue' | 'utility' | 'other';

export type IncidentPriority = 'critical' | 'high' | 'medium' | 'low';

/** Route segment for each form step: /incident-report/<StepId>. */
export type ReportStepId = '1' | '2' | '3-1' | '3-2' | '3-3' | '3-4';

/** Position in the three-part progress bar (03.1 to 03.4 all sit under part 3). */
export type ProgressStage = 1 | 2 | 3;
