import { useState } from 'react';
import { useNavigate } from 'react-router';
import { AUTO_INSERT_TAGS } from '../../../data/incidentTriage';
import { useWithBase } from '../../../lib/routeBase';
import { useIncidentReportForm } from '../IncidentReportLayout';
import { HazardTag } from '../components/HazardTag';
import { LocationDetailsCard } from '../components/LocationDetailsCard';
import { appendToDescription } from '../reportFormat';
import { reportStepPath } from '../steps';

const FIELD =
  'w-full rounded-search border border-field-border bg-card text-label text-navy outline-none placeholder:text-placeholder focus-visible:border-primary';

/** Step 03.3: Incident Details & Hazards (Figma: Incident Report - 03.3, 1:17 with the <CATEGORY> - Auto-insert tags). */
export function DetailsStep() {
  const navigate = useNavigate();
  const withBase = useWithBase();
  const { form, updateForm } = useIncidentReportForm();
  const [error, setError] = useState<string | null>(null);
  const category = form.category ?? 'other';
  const tags = AUTO_INSERT_TAGS[category];

  const insertTag = (tag: string) => {
    setError(null);
    updateForm({
      description: appendToDescription(form.description, tag),
      hazardTags: form.hazardTags.includes(tag) ? form.hazardTags : [...form.hazardTags, tag],
    });
  };

  const handleContinue = () => {
    if (!form.description.trim()) {
      setError('Please describe what happened before continuing.');
      return;
    }
    const people = Number.parseInt(form.estimatedAffectedPeople, 10);
    if (!Number.isFinite(people) || people < 0) {
      setError('Please enter the estimated number of people affected.');
      return;
    }
    setError(null);
    void navigate(withBase(reportStepPath('3-4')));
  };

  return (
    <LocationDetailsCard onBack={() => void navigate(withBase(reportStepPath('3-2')))} onContinue={handleContinue}>
      <div className="mt-5 flex items-baseline gap-1.5">
        <h3 className="font-heading text-incident font-bold tracking-[0.04em] text-navy">Incident Details &amp; Hazards</h3>
        <span className="text-xs text-placeholder">(Tap tags to auto-insert into description)</span>
        <span className="ml-auto font-heading text-[13px] font-bold tracking-[0.04em] text-primary">
          Matched to: {category.toUpperCase()}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap justify-between gap-x-1.5 gap-y-2">
        {tags.map((tag) => (
          <HazardTag key={tag} label={tag} selected={form.hazardTags.includes(tag)} onClick={() => insertTag(tag)} />
        ))}
      </div>
      <div className="relative mt-2.5">
        <textarea
          aria-label="Describe what happened, visible hazards, and estimated number of people affected (required)"
          required
          value={form.description}
          onChange={(event) => {
            setError(null);
            updateForm({ description: event.target.value });
          }}
          placeholder="Describe what happened, visible hazards, and estimated number of people affected."
          className={`${FIELD} h-48 resize-none px-6.5 py-6`}
        />
        <span aria-hidden="true" className="absolute top-3 right-6 text-exit">
          *
        </span>
      </div>
      <div className="mt-1.5 grid grid-cols-[1fr_223px] gap-2.5">
        <input
          type="text"
          aria-label="Visible hazards (optional)"
          value={form.visibleHazards}
          onChange={(event) => updateForm({ visibleHazards: event.target.value })}
          placeholder="Visible hazards (Optional)"
          className={`${FIELD} h-12.5 px-6.5`}
        />
        <div className="relative">
          <input
            type="number"
            min={0}
            required
            aria-label="People affected (required)"
            value={form.estimatedAffectedPeople}
            onChange={(event) => {
              setError(null);
              updateForm({ estimatedAffectedPeople: event.target.value });
            }}
            placeholder="People Affected"
            className={`${FIELD} h-12.5 pr-10 pl-5`}
          />
          <span aria-hidden="true" className="absolute top-2.5 right-6 text-exit">
            *
          </span>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm font-semibold text-exit">
          {error}
        </p>
      )}
    </LocationDetailsCard>
  );
}
