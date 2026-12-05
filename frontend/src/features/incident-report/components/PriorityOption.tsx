import type { PriorityChoice } from '../../../data/incidentReport';

/** Priority card, shown as in Figma (static for now). */
export function PriorityOption({ choice }: { choice: PriorityChoice }) {
  return (
    <div className="flex h-15 items-center justify-between rounded-pill border border-field-border/60 bg-white/60 pr-8.75 pl-7.5 shadow-chip-sm">
      <span className="flex flex-col">
        <span className="text-base font-bold text-navy">{choice.label}</span>
        <span className="text-base text-placeholder">{choice.description}</span>
      </span>
      <img src={choice.icon} alt="" className="size-8.25" />
    </div>
  );
}
