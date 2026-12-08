import { useNavigate } from 'react-router';
import userIcon from '../../../../assets/incident-report/user.png';
import phoneIcon from '../../../../assets/incident-report/phone.png';
import { reportStepPath } from '../../../../features/incident-report/steps';
import { MobileStepCard } from '../components/MobileStepCard';
import { MobileStepFooter } from '../components/MobileStepFooter';
import { MobileTextField } from '../components/MobileTextField';

/** Step 01: Reporter Information. Static like desktop: only Continue works. */
export function MobileReporterInfoStep() {
  const navigate = useNavigate();

  return (
    <MobileStepCard
      stage={1}
      title="Reporter Information"
      description="Provide your details first so barangay dispatchers can verify your report."
      footer={<MobileStepFooter onContinue={() => void navigate(reportStepPath('2'))} />}
    >
      <div className="flex flex-col gap-6 px-0.5 pt-6">
        <MobileTextField label="Full Name" icon={userIcon} iconClass="size-4.5" placeholder="ex. Juan Dela Cruz" />
        <MobileTextField
          label="Affiliation / Role"
          icon={userIcon}
          iconClass="size-4.5"
          placeholder="ex. Barangay Resident, Rescuer, etc."
        />
        <MobileTextField label="Mobile Number" icon={phoneIcon} iconClass="size-6.75" placeholder="ex. 099X-XXX-XXXX" />
      </div>
      {/* TODO(unconnected): confidentiality checkbox has no prototype action, same as desktop. */}
      <label htmlFor="mobile-report-confidential" className="mt-7 flex items-start gap-2.5 px-0.5">
        <input
          id="mobile-report-confidential"
          type="checkbox"
          checked={false}
          readOnly
          disabled
          className="mt-0.5 size-mobile-check shrink-0 appearance-none rounded-control border border-field-border bg-white"
        />
        <span className="text-mobile-check text-placeholder">
          Keep my name confidential on public community logs (visible only to dispatchers)
        </span>
      </label>
    </MobileStepCard>
  );
}
