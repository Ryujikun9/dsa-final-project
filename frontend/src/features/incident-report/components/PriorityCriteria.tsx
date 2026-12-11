import { PRIORITY_CRITERIA } from '../../../data/incidentTriage';

/** "RULE-BASED PRIORITY CRITERIA (BASIS FOR AUTOMATIC TRIAGE)" panel on step 02. */
export function PriorityCriteria() {
  return (
    <section
      aria-labelledby="priority-criteria-title"
      className="rounded-search border border-field-border bg-white px-5.25 pt-5 pb-4"
    >
      <h3 id="priority-criteria-title" className="font-heading text-label leading-normal font-black text-navy">
        RULE-BASED PRIORITY CRITERIA (BASIS FOR AUTOMATIC TRIAGE)
      </h3>
      <ul className="mt-4 grid grid-cols-4 gap-2.5 pl-2.25">
        {PRIORITY_CRITERIA.map((rule) => (
          <li key={rule.title} className="h-30.75 rounded-card border border-criteria bg-surface px-4.5 pt-4">
            <p className="font-heading text-[13px] leading-normal font-bold text-navy">{rule.title}</p>
            <p className="mt-2 text-xs leading-normal font-light text-black">{rule.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
