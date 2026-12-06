import { useState } from 'react';
import { useNavigate } from 'react-router';
import { EvidenceDropzone } from '../components/EvidenceDropzone';
import { LocationDetailsCard } from '../components/LocationDetailsCard';
import { SectionHeading } from '../components/SectionHeading';
import { SubmittedReportModal } from '../components/SubmittedReportModal';
import { reportStepPath } from '../steps';
import { useWithBase } from '../../../lib/routeBase';

/** Step 03.4: Photo / Video Evidence (flow screen 12). Submit opens the Critical popup, as in the prototype. */
export function EvidenceStep() {
  const navigate = useNavigate();
  const withBase = useWithBase();
  const [submitted, setSubmitted] = useState(false);

  return (
    <>
      <LocationDetailsCard
        onBack={() => void navigate(withBase(reportStepPath('3-3')))}
        onContinue={() => setSubmitted(true)}
        continueLabel="Submit"
      >
        <SectionHeading
          title="Photo / Video Evidence"
          note="(Optional)"
          aside={<span className="text-sm font-semibold text-primary">+ Load Sample Media</span>}
          className="mt-5"
        />
        <div className="mt-5.5">
          <EvidenceDropzone />
        </div>
        <hr className="mt-8 border-panel-grey" />
      </LocationDetailsCard>
      {submitted && <SubmittedReportModal priority="critical" onClose={() => setSubmitted(false)} />}
    </>
  );
}
