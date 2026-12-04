import { useNavigate } from 'react-router';
import { INCIDENT_CATEGORIES, INCIDENT_PRIORITIES } from '../../../data/incidentReport';
import { CategoryOption } from '../components/CategoryOption';
import { ChoiceGroup } from '../components/ChoiceGroup';
import { PriorityOption } from '../components/PriorityOption';
import { SlaChip } from '../components/SlaChip';
import { StepCard } from '../components/StepCard';
import { StepFooter } from '../components/StepFooter';
import { reportStepPath } from '../steps';
import { useWithBase } from '../../../lib/routeBase';

/** Step 02: Incident & Priority (flow screen 8). Static for now: only Back and Continue work. */
export function IncidentPriorityStep() {
  const navigate = useNavigate();
  const withBase = useWithBase();

  return (
    <StepCard
      stage={2}
      title="Incident & Priority"
      description="Select the category that best describes the emergency and assign its urgency level."
      footer={
        <StepFooter
          onBack={() => void navigate(withBase(reportStepPath('1')))}
          onContinue={() => void navigate(withBase(reportStepPath('3-1')))}
        />
      }
    >
      <ChoiceGroup label="Select Incident Category" className="mt-4.75">
        <div className="mx-5.75 mt-3 grid grid-cols-3 gap-x-2.25 gap-y-1.5">
          {INCIDENT_CATEGORIES.map((choice) => (
            <CategoryOption key={choice.value} choice={choice} />
          ))}
        </div>
      </ChoiceGroup>
      <ChoiceGroup label="Urgency / Priority Level" aside={<SlaChip />} className="mt-6.5 pr-4.5">
        <div className="mt-5.75 ml-3.5 grid grid-cols-2 gap-x-3.25 gap-y-1.75">
          {INCIDENT_PRIORITIES.map((choice) => (
            <PriorityOption key={choice.value} choice={choice} />
          ))}
        </div>
      </ChoiceGroup>
    </StepCard>
  );
}
