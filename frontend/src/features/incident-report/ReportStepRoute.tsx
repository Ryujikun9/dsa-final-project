import { Navigate, useParams } from 'react-router';
import { StepProgress } from './components/StepProgress';
import { isReportStepId, progressStageOf, reportStepPath } from './steps';
import { AuthoritiesStep } from './steps/AuthoritiesStep';
import { DetailsStep } from './steps/DetailsStep';
import { EvidenceStep } from './steps/EvidenceStep';
import { IncidentPriorityStep } from './steps/IncidentPriorityStep';
import { LocationStep } from './steps/LocationStep';
import { ReporterInfoStep } from './steps/ReporterInfoStep';
import type { ReportStepId } from './types';
import { useWithBase } from '../../lib/routeBase';

function StepContent({ step }: { step: ReportStepId }) {
  switch (step) {
    case '1':
      return <ReporterInfoStep />;
    case '2':
      return <IncidentPriorityStep />;
    case '3-1':
      return <AuthoritiesStep />;
    case '3-2':
      return <LocationStep />;
    case '3-3':
      return <DetailsStep />;
    case '3-4':
      return <EvidenceStep />;
  }
}

/** /incident-report/:step. Unknown steps go to 01. UI only for now, so any step can be opened directly. */
export function ReportStepRoute() {
  const { step } = useParams();
  const withBase = useWithBase();

  if (!isReportStepId(step)) return <Navigate to={withBase(reportStepPath('1'))} replace />;

  return (
    <>
      <StepProgress current={progressStageOf(step)} />
      <StepContent key={step} step={step} />
    </>
  );
}
