import { useNavigate } from 'react-router';
import { AuthoritiesPrompt } from '../components/AuthoritiesPrompt';
import { LocationDetailsCard } from '../components/LocationDetailsCard';
import { SuggestedHotlines } from '../components/SuggestedHotlines';
import { reportStepPath } from '../steps';
import { useWithBase } from '../../../lib/routeBase';

/** Step 03.1: Authorities / Hotline Prompt (flow screen 9), as in Figma with NO selected. */
export function AuthoritiesStep() {
  const navigate = useNavigate();
  const withBase = useWithBase();

  return (
    <LocationDetailsCard
      onBack={() => void navigate(withBase(reportStepPath('2')))}
      onContinue={() => void navigate(withBase(reportStepPath('3-2')))}
    >
      <div className="mt-2 pl-2">
        <AuthoritiesPrompt notified={false} />
      </div>
      <hr className="mt-3 mb-1.5 border-panel-grey" />
      <SuggestedHotlines />
    </LocationDetailsCard>
  );
}
