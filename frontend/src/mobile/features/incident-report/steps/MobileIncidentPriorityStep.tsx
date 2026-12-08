import { useNavigate } from 'react-router';
import { INCIDENT_CATEGORIES, INCIDENT_PRIORITIES } from '../../../../data/incidentReport';
import { reportStepPath } from '../../../../features/incident-report/steps';
import { MobileCategoryOption } from '../components/MobileCategoryOption';
import { MobilePriorityOption } from '../components/MobilePriorityOption';
import { MobileSlaChip } from '../components/MobileSlaChip';
import { MobileStepCard } from '../components/MobileStepCard';
import { MobileStepFooter } from '../components/MobileStepFooter';

/** Step 02: Incident & Priority. Static like desktop: only Back and Continue work. */
export function MobileIncidentPriorityStep() {
  const navigate = useNavigate();

  return (
    <MobileStepCard
      stage={2}
      title="Incident & Priority"
      description="Select the category that best describes the emergency and assign its urgency level."
      footer={
        <MobileStepFooter
          onBack={() => void navigate(reportStepPath('1'))}
          onContinue={() => void navigate(reportStepPath('3-1'))}
        />
      }
    >
      <p className="mt-6 px-1 text-mobile-field-label font-bold text-navy">Select Incident Category *</p>
      <div className="mt-4 grid grid-cols-3 gap-2 px-1">
        {INCIDENT_CATEGORIES.map((choice) => (
          <MobileCategoryOption key={choice.value} choice={choice} />
        ))}
      </div>
      <div className="mt-8 flex items-center justify-between gap-2 px-1">
        <span className="text-mobile-field-label font-bold whitespace-nowrap text-navy">Urgency / Priority Level *</span>
        <MobileSlaChip />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-x-1.5 gap-y-3.5">
        {INCIDENT_PRIORITIES.map((choice) => (
          <MobilePriorityOption key={choice.value} choice={choice} />
        ))}
      </div>
    </MobileStepCard>
  );
}
