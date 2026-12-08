import { useState } from 'react';
import { useNavigate } from 'react-router';
import { SubmittedReportModal } from '../../../../features/incident-report/components/SubmittedReportModal';
import { reportStepPath } from '../../../../features/incident-report/steps';
import { MobileEvidenceDropzone } from '../components/MobileEvidenceDropzone';
import { MobileLocationDetailsCard } from '../components/MobileLocationDetailsCard';

/** Step 03.4: Photo / Video Evidence. Submit opens the desktop Critical popup, shrunk to fit the phone. */
export function MobileEvidenceStep() {
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);

  return (
    <>
      <MobileLocationDetailsCard
        onBack={() => void navigate(reportStepPath('3-3'))}
        onContinue={() => setSubmitted(true)}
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
      {submitted && (
        <div className="fixed inset-0 z-1000">
          <SubmittedReportModal
            priority="critical"
            onClose={() => setSubmitted(false)}
            className="zoom-mobile-popup"
          />
        </div>
      )}
    </>
  );
}
