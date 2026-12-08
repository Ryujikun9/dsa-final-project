import { useNavigate } from 'react-router';
import { HAZARD_TAGS } from '../../../../data/reportStepThree';
import { reportStepPath } from '../../../../features/incident-report/steps';
import { MobileLocationDetailsCard } from '../components/MobileLocationDetailsCard';

/** Step 03.3: Details and Hazards. Static like desktop: only Back and Continue work. */
export function MobileDetailsStep() {
  const navigate = useNavigate();

  return (
    <MobileLocationDetailsCard
      onBack={() => void navigate(reportStepPath('3-2'))}
      onContinue={() => void navigate(reportStepPath('3-4'))}
    >
      <h2 className="mt-1 px-1 text-mobile-section font-bold text-navy">Incident Details &amp; Hazards</h2>
      <p className="px-1 text-xs text-placeholder">Tap tags to quick-add</p>
      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2.5">
        {HAZARD_TAGS.map((tag) => (
          <span
            key={tag}
            className="flex h-mobile-hazard-tag items-center justify-center rounded-mobile-tag border border-outline bg-white text-mobile-priority font-extrabold whitespace-nowrap text-black shadow-raised"
          >
            + {tag}
          </span>
        ))}
      </div>
      <div className="-mx-2 mt-4.5 h-mobile-hazard-notes rounded-mobile-tag border border-outline bg-card px-3.5 py-5 text-mobile-field text-placeholder shadow-raised">
        Describe what happened, visible hazards, and estimated number of people affected.
      </div>
    </MobileLocationDetailsCard>
  );
}
