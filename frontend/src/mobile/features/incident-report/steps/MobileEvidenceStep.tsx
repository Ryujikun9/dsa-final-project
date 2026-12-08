import { useNavigate } from 'react-router';
import { reportStepPath } from '../../../../features/incident-report/steps';
import { MobileEvidenceDropzone } from '../components/MobileEvidenceDropzone';
import { MobileLocationDetailsCard } from '../components/MobileLocationDetailsCard';

/** Step 03.4: Photo / Video Evidence. Only Back works until the mobile Submitted popup frame is built. */
export function MobileEvidenceStep() {
  const navigate = useNavigate();

  const handleSubmit = () => {
    // TODO(unconnected): desktop opens the Submitted popup here; the mobile popup has no Figma frame yet.
  };

  return (
    <MobileLocationDetailsCard
      onBack={() => void navigate(reportStepPath('3-3'))}
      onContinue={handleSubmit}
      continueLabel="Submit"
    >
      <div className="mt-3.5 flex items-baseline justify-between px-1">
        <h2 className="text-mobile-section font-bold text-navy">Photo / Video Evidence</h2>
        <span className="text-xs text-placeholder">(Optional)</span>
      </div>
      <div className="-mx-2 mt-3">
        <MobileEvidenceDropzone />
      </div>
      <hr className="mt-4 border-panel-grey" />
    </MobileLocationDetailsCard>
  );
}
