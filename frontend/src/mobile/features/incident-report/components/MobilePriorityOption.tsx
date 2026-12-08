import type { PriorityChoice } from '../../../../data/incidentReport';

/** Priority card, static like the desktop card. */
export function MobilePriorityOption({ choice }: { choice: PriorityChoice }) {
  return (
    <div className="flex h-mobile-priority items-center gap-1 rounded-pill border border-field-border/60 bg-white/60 pr-2.5 pl-3 shadow-chip-sm">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-mobile-priority font-bold whitespace-nowrap text-navy">{choice.label}</span>
        <span className="text-xs leading-3.75 text-placeholder">{choice.description}</span>
      </span>
      <img src={choice.icon} alt="" className="size-6 shrink-0 self-end mb-2.5" />
    </div>
  );
}
