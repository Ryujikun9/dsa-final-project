import sirenIcon from '../../../assets/incident-report/siren.png';
import { YesNoToggle } from './YesNoToggle';

interface AuthoritiesPromptProps {
  notified: boolean;
  onChange?: (notified: boolean) => void;
}

/** "Authorities Notified (Police / 911 / BFP)" row with its YES / NO switch. */
export function AuthoritiesPrompt({ notified, onChange }: AuthoritiesPromptProps) {
  return (
    <div className="flex items-center gap-2.75">
      <img src={sirenIcon} alt="" className="size-8.5 shrink-0" />
      <div className="flex flex-col gap-0.5">
        <h2 className="text-lg leading-tight font-bold text-navy">Authorities Notified (Police / 911 / BFP)</h2>
        <p className="text-sm leading-tight text-placeholder">Have you already contacted an emergency authority or rescue team?</p>
      </div>
      <span className="ml-auto">
        <YesNoToggle value={notified} onChange={onChange} />
      </span>
    </div>
  );
}
