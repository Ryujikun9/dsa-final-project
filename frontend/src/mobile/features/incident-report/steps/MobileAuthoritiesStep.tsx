import { useNavigate } from 'react-router';
import { reportStepPath } from '../../../../features/incident-report/steps';
import { MobileAuthoritiesPrompt } from '../components/MobileAuthoritiesPrompt';
import { MobileStepCard } from '../components/MobileStepCard';
import { MobileStepFooter } from '../components/MobileStepFooter';
import { MobileSuggestedHotlines } from '../components/MobileSuggestedHotlines';

/** Step 03.1: Authorities / Hotline Prompt, with NO selected as in Figma. Only Back and Continue work. */
export function MobileAuthoritiesStep() {
  const navigate = useNavigate();

  return (
    <MobileStepCard
      stage={3}
      title="Location, Details, & Evidence"
      description="Confirm the incident pinpoint, describe hazards, and attach optional photos or video."
      footer={
        <MobileStepFooter
          onBack={() => void navigate(reportStepPath('2'))}
          onContinue={() => void navigate(reportStepPath('3-2'))}
        />
      }
    >
      <div className="mt-2.5 pl-1">
        <MobileAuthoritiesPrompt notified={false} />
      </div>
      <hr className="mt-2.5 mb-2.5 border-panel-grey" />
      <MobileSuggestedHotlines />
    </MobileStepCard>
  );
}
