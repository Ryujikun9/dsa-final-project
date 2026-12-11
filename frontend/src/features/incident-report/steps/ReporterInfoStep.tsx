import { useState } from 'react';
import { useNavigate } from 'react-router';
import { AFFILIATION_OPTIONS, SUFFIX_OPTIONS } from '../../../data/incidentTriage';
import { useWithBase } from '../../../lib/routeBase';
import { useIncidentReportForm } from '../IncidentReportLayout';
import { ReportField } from '../components/ReportField';
import { ReportInput } from '../components/ReportInput';
import { ReportSelect } from '../components/ReportSelect';
import { StepCard } from '../components/StepCard';
import { StepFooter } from '../components/StepFooter';
import { formatMobileNumber, fullReporterName } from '../reportFormat';
import { reportStepPath } from '../steps';
import type { IncidentFormState } from '../types';

const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

/** Step 01: Reporter Information (Figma: Incident Report - 01, 643:1513). */
export function ReporterInfoStep() {
  const navigate = useNavigate();
  const withBase = useWithBase();
  const { form, updateForm } = useIncidentReportForm();
  const [error, setError] = useState<string | null>(null);

  const update = (patch: Partial<IncidentFormState>) => {
    setError(null);
    const next = { ...form, ...patch };
    updateForm({ ...patch, reporterName: fullReporterName(next) });
  };

  const handleContinue = () => {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError('Please enter your first and last name.');
      return;
    }
    if (!form.reporterAffiliation) {
      setError('Please choose your affiliation or role.');
      return;
    }
    if (!/^09\d{2}-\d{3}-\d{4}$/.test(form.reporterContact)) {
      setError('Please enter an 11-digit mobile number (099X-XXX-XXXX).');
      return;
    }
    setError(null);
    void navigate(withBase(reportStepPath('2')));
  };

  return (
    <StepCard
      stage={1}
      title="Reporter Information"
      description="Provide your complete name and contact details so barangay dispatchers can verify your report."
      footer={<StepFooter divider onContinue={handleContinue} />}
    >
      <div className="mt-8.75 grid grid-cols-[328px_262px_293px_139px] gap-6">
        <ReportField label="First Name" htmlFor="report-first-name" required>
          <ReportInput
            id="report-first-name"
            autoComplete="given-name"
            placeholder="ex. Juan"
            value={form.firstName}
            onChange={(firstName) => update({ firstName })}
          />
        </ReportField>
        <ReportField label="Middle Name" htmlFor="report-middle-name" note="(Optional)">
          <ReportInput
            id="report-middle-name"
            autoComplete="additional-name"
            placeholder="Dela"
            value={form.middleName}
            onChange={(middleName) => update({ middleName })}
          />
        </ReportField>
        <ReportField label="Last Name" htmlFor="report-last-name" required>
          <ReportInput
            id="report-last-name"
            autoComplete="family-name"
            placeholder="Cruz"
            value={form.lastName}
            onChange={(lastName) => update({ lastName })}
          />
        </ReportField>
        <ReportField label="Suffix" htmlFor="report-suffix">
          <ReportSelect
            id="report-suffix"
            value={form.suffix || 'None'}
            options={toOptions(SUFFIX_OPTIONS)}
            placeholder="None"
            onChange={(suffix) => update({ suffix })}
          />
        </ReportField>
      </div>
      <div className="mt-4.75 grid grid-cols-2 gap-6">
        <ReportField label="Affiliation / Role" htmlFor="report-affiliation" required>
          <ReportSelect
            id="report-affiliation"
            value={form.reporterAffiliation || null}
            options={toOptions(AFFILIATION_OPTIONS)}
            placeholder="Choose your Affiliation"
            onChange={(reporterAffiliation) => update({ reporterAffiliation })}
          />
        </ReportField>
        <ReportField label="Mobile Number" htmlFor="report-mobile" required>
          <ReportInput
            id="report-mobile"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="099X-XXX-XXXX"
            value={form.reporterContact}
            onChange={(value) => update({ reporterContact: formatMobileNumber(value) })}
          />
        </ReportField>
      </div>
      <label
        htmlFor="report-confidential"
        className="mt-6.25 flex h-14.25 cursor-pointer items-center gap-4 rounded-request border border-field-border bg-white pl-5.25"
      >
        <span className="relative flex size-7.5 shrink-0">
          <input
            id="report-confidential"
            type="checkbox"
            checked={form.keepConfidential}
            onChange={(event) => updateForm({ keepConfidential: event.target.checked })}
            className="peer size-full cursor-pointer appearance-none rounded-[3px] border border-filter-ink bg-white checked:border-primary checked:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="pointer-events-none absolute inset-1.5 hidden fill-none stroke-white stroke-3 peer-checked:block"
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="text-base text-black">
          Keep my name confidential on public community logs (visible only to dispatchers)
        </span>
      </label>
      {error && (
        <p role="alert" className="mt-4 text-base font-semibold text-exit">
          {error}
        </p>
      )}
    </StepCard>
  );
}
