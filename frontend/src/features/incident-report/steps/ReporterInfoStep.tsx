import { useState } from 'react';
import { useNavigate } from 'react-router';
import userIcon from '../../../assets/incident-report/user.png';
import phoneIcon from '../../../assets/incident-report/phone.png';
import { Checkbox } from '../../../components/Checkbox';
import { TextField } from '../../../components/TextField';
import { useWithBase } from '../../../lib/routeBase';
import { useIncidentReportForm } from '../IncidentReportLayout';
import { StepCard } from '../components/StepCard';
import { StepFooter } from '../components/StepFooter';
import { reportStepPath } from '../steps';

/** Step 01: Reporter Information (flow screen 7). */
export function ReporterInfoStep() {
  const navigate = useNavigate();
  const withBase = useWithBase();
  const { form, updateForm } = useIncidentReportForm();
  const [error, setError] = useState<string | null>(null);

  const handleContinue = () => {
    if (!form.reporterName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!form.reporterAffiliation.trim()) {
      setError('Please enter your affiliation or role.');
      return;
    }
    if (!form.reporterContact.trim()) {
      setError('Please enter your mobile number.');
      return;
    }
    setError(null);
    void navigate(withBase(reportStepPath('2')));
  };

  return (
    <StepCard
      stage={1}
      title="Reporter Information"
      description="Provide your details first so barangay dispatchers can verify your report."
      footer={<StepFooter onContinue={handleContinue} />}
    >
      <TextField
        className="mt-10.25"
        label="Full Name"
        required
        icon={userIcon}
        placeholder="ex. Juan Dela Cruz"
        value={form.reporterName}
        onChange={(value) => {
          setError(null);
          updateForm({ reporterName: value });
        }}
      />
      <div className="mt-8.5 grid grid-cols-2 gap-7">
        <TextField
          label="Affiliation / Role"
          required
          placeholder="ex. Barangay Resident, Rescuer, etc."
          value={form.reporterAffiliation}
          onChange={(value) => {
            setError(null);
            updateForm({ reporterAffiliation: value });
          }}
        />
        <TextField
          label="Mobile Number"
          required
          icon={phoneIcon}
          iconClass="size-7"
          placeholder="ex. 099X-XXX-XXXX"
          value={form.reporterContact}
          onChange={(value) => {
            setError(null);
            updateForm({ reporterContact: value });
          }}
        />
      </div>
      <div className="mt-8">
        <Checkbox
          id="report-confidential"
          checked={form.keepConfidential}
          onChange={(checked) => updateForm({ keepConfidential: checked })}
        >
          Keep my name confidential on public community logs (visible only to dispatchers)
        </Checkbox>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-base font-semibold text-exit">
          {error}
        </p>
      )}
    </StepCard>
  );
}
