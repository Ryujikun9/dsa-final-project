import { useState } from 'react';
import { useNavigate } from 'react-router';
import { HAZARD_TAGS } from '../../../data/reportStepThree';
import { useWithBase } from '../../../lib/routeBase';
import { useIncidentReportForm } from '../IncidentReportLayout';
import { HazardTag } from '../components/HazardTag';
import { LocationDetailsCard } from '../components/LocationDetailsCard';
import { SectionHeading } from '../components/SectionHeading';
import { reportStepPath } from '../steps';

/** Step 03.3: Details and Hazards (flow screen 11). */
export function DetailsStep() {
  const navigate = useNavigate();
  const withBase = useWithBase();
  const { form, updateForm } = useIncidentReportForm();
  const [error, setError] = useState<string | null>(null);

  const toggleTag = (tag: string) => {
    const exists = form.hazardTags.includes(tag);
    const nextTags = exists
      ? form.hazardTags.filter((item) => item !== tag)
      : [...form.hazardTags, tag];
    updateForm({ hazardTags: nextTags });
  };

  const handleContinue = () => {
    if (!form.description.trim()) {
      setError('Please describe what happened before continuing.');
      return;
    }
    setError(null);
    void navigate(withBase(reportStepPath('3-4')));
  };

  return (
    <LocationDetailsCard
      onBack={() => void navigate(withBase(reportStepPath('3-2')))}
      onContinue={handleContinue}
    >
      <SectionHeading
        title="Incident Details & Hazards"
        aside={<span className="text-lg text-placeholder">Tap tags to quick-add</span>}
        className="mt-3"
      />
      <div className="mt-3 ml-3.25 flex flex-wrap gap-x-5.25 gap-y-2.5">
        {HAZARD_TAGS.map((tag) => (
          <HazardTag
            key={tag}
            label={tag}
            selected={form.hazardTags.includes(tag)}
            onToggle={() => toggleTag(tag)}
          />
        ))}
      </div>
      <textarea
        aria-label="Incident description"
        value={form.description}
        onChange={(event) => {
          setError(null);
          updateForm({ description: event.target.value });
        }}
        placeholder="Describe what happened, visible hazards, and estimated number of people affected."
        className="mt-4 h-36 w-full resize-none rounded-search border border-outline bg-card px-6 py-4 text-lg text-navy shadow-raised outline-none placeholder:text-placeholder focus:border-primary"
      />
      <div className="mt-3 grid grid-cols-[1fr_220px] gap-3">
        <input
          type="text"
          aria-label="Visible hazards"
          value={form.visibleHazards}
          onChange={(event) => updateForm({ visibleHazards: event.target.value })}
          placeholder="Visible hazards (optional)"
          className="h-11 rounded-search border border-outline bg-white px-4 text-base text-navy shadow-raised outline-none placeholder:text-placeholder focus:border-primary"
        />
        <input
          type="number"
          min={0}
          aria-label="Estimated people affected"
          value={form.estimatedAffectedPeople}
          onChange={(event) => updateForm({ estimatedAffectedPeople: event.target.value })}
          placeholder="Est. people affected"
          className="h-11 rounded-search border border-outline bg-white px-4 text-base text-navy shadow-raised outline-none placeholder:text-placeholder focus:border-primary"
        />
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm font-semibold text-exit">
          {error}
        </p>
      )}
    </LocationDetailsCard>
  );
}
