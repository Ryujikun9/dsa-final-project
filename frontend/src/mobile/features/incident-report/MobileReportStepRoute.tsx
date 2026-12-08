import { Navigate, useParams } from 'react-router';
import { isReportStepId, progressStageOf, reportStepPath } from '../../../features/incident-report/steps';
import type { ReportStepId } from '../../../features/incident-report/types';
import { MobilePlaceholderPage } from '../../pages/MobilePlaceholderPage';
import { MobileStepProgress } from './components/MobileStepProgress';
import { MobileAuthoritiesStep } from './steps/MobileAuthoritiesStep';
import { MobileIncidentPriorityStep } from './steps/MobileIncidentPriorityStep';
import { MobileReporterInfoStep } from './steps/MobileReporterInfoStep';

function StepContent({ step }: { step: ReportStepId }) {
  switch (step) {
    case '1':
      return <MobileReporterInfoStep />;
    case '2':
      return <MobileIncidentPriorityStep />;
    case '3-1':
      return <MobileAuthoritiesStep />;
    default:
      // Steps 03.2 to 03.4 get their mobile frames in a later phase.
      return <MobilePlaceholderPage title="Location & Details" />;
  }
}

/** /incident-report/:step on mobile. Unknown steps go to 01, like desktop. */
export function MobileReportStepRoute() {
  const { step } = useParams();

  if (!isReportStepId(step)) return <Navigate to={reportStepPath('1')} replace />;

  return (
    <>
      <MobileStepProgress current={progressStageOf(step)} />
      <StepContent key={step} step={step} />
    </>
  );
}
