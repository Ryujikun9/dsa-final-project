import { useNavigate } from 'react-router';
import checkIcon from '../../../assets/incident-report/check-circle.svg';
import { useWithBase } from '../../../lib/routeBase';
import { useIncidentReportForm } from '../IncidentReportLayout';
import { AuthoritiesPrompt } from '../components/AuthoritiesPrompt';
import { LocationDetailsCard } from '../components/LocationDetailsCard';
import { SuggestedHotlines } from '../components/SuggestedHotlines';
import { reportStepPath } from '../steps';

/** Step 03.1: Authorities / Hotline Prompt (flow screen 9). */
export function AuthoritiesStep() {
  const navigate = useNavigate();
  const withBase = useWithBase();
  const { form, updateForm } = useIncidentReportForm();

  return (
    <LocationDetailsCard
      onBack={() => void navigate(withBase(reportStepPath('2')))}
      onContinue={() => void navigate(withBase(reportStepPath('3-2')))}
    >
      <div className="mt-2 pl-2">
        <AuthoritiesPrompt
          notified={form.authoritiesNotified}
          onChange={(authoritiesNotified) => updateForm({ authoritiesNotified })}
        />
      </div>
      <hr className="mt-3 mb-1.5 border-panel-grey" />
      {form.authoritiesNotified ? (
        <div className="mt-4 space-y-3 px-2">
          <p className="flex h-12.75 items-center gap-2.75 rounded-card bg-notified pl-7 text-label font-bold text-navy shadow-inset-sm">
            <img src={checkIcon} alt="" className="size-5" />
            Authority notified — proceeding with Incident Details and Hazards
          </p>
          <p className="text-sm text-placeholder">
            Continuing will also notify Barangay DRRM rescuers so teams can coordinate without duplicate dispatch.
          </p>
        </div>
      ) : (
        <SuggestedHotlines />
      )}
    </LocationDetailsCard>
  );
}
