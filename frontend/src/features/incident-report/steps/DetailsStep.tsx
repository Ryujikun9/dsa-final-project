import { useNavigate } from 'react-router';
import { HAZARD_TAGS } from '../../../data/reportStepThree';
import { HazardTag } from '../components/HazardTag';
import { LocationDetailsCard } from '../components/LocationDetailsCard';
import { SectionHeading } from '../components/SectionHeading';
import { reportStepPath } from '../steps';
import { useWithBase } from '../../../lib/routeBase';

/** Step 03.3: Details and Hazards (flow screen 11). Static for now: only Back and Continue work. */
export function DetailsStep() {
  const navigate = useNavigate();
  const withBase = useWithBase();

  return (
    <LocationDetailsCard
      onBack={() => void navigate(withBase(reportStepPath('3-2')))}
      onContinue={() => void navigate(withBase(reportStepPath('3-4')))}
    >
      <SectionHeading
        title="Incident Details & Hazards"
        aside={<span className="text-lg text-placeholder">Tap tags to quick-add</span>}
        className="mt-5"
      />
      <div className="mt-4 ml-3.25 flex flex-wrap gap-x-5.25 gap-y-3">
        {HAZARD_TAGS.map((tag) => (
          <HazardTag key={tag} label={tag} />
        ))}
      </div>
      <div className="mt-5.25 h-hazard-notes rounded-search border border-outline bg-card px-6 py-5 text-lg text-placeholder shadow-raised">
        Describe what happened, visible hazards, and estimated number of people affected.
      </div>
    </LocationDetailsCard>
  );
}
