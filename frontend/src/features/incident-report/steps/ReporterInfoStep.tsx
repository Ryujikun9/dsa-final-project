import { useNavigate } from 'react-router';
import userIcon from '../../../assets/incident-report/user.png';
import phoneIcon from '../../../assets/incident-report/phone.png';
import { Checkbox } from '../../../components/Checkbox';
import { TextField } from '../../../components/TextField';
import { StepCard } from '../components/StepCard';
import { StepFooter } from '../components/StepFooter';
import { reportStepPath } from '../steps';
import { useWithBase } from '../../../lib/routeBase';

/** Step 01: Reporter Information (flow screen 7). Static for now: only Continue works. */
export function ReporterInfoStep() {
  const navigate = useNavigate();
  const withBase = useWithBase();

  return (
    <StepCard
      stage={1}
      title="Reporter Information"
      description="Provide your details first so barangay dispatchers can verify your report."
      footer={<StepFooter onContinue={() => void navigate(withBase(reportStepPath('2')))} />}
    >
      <TextField className="mt-10.25" label="Full Name" required icon={userIcon} placeholder="ex. Juan Dela Cruz" />
      <div className="mt-8.5 grid grid-cols-2 gap-7">
        <TextField label="Affiliation / Role" required placeholder="ex. Barangay Resident, Rescuer, etc." />
        <TextField
          label="Mobile Number"
          required
          icon={phoneIcon}
          iconClass="size-7"
          placeholder="ex. 099X-XXX-XXXX"
        />
      </div>
      <div className="mt-8">
        {/* TODO(unconnected): confidentiality checkbox has no prototype action. */}
        <Checkbox id="report-confidential" checked={false}>
          Keep my name confidential on public community logs (visible only to dispatchers)
        </Checkbox>
      </div>
    </StepCard>
  );
}
