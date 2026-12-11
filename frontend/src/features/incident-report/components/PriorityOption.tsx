import type { PriorityChoice } from '../../../data/incidentReport';

interface PriorityOptionProps {
  choice: PriorityChoice;
  selected?: boolean;
  onSelect?: () => void;
}

/** Interactive urgency/priority card. */
export function PriorityOption({ choice, selected = false, onSelect }: PriorityOptionProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex h-15 cursor-pointer items-center justify-between rounded-pill border pr-8.75 pl-7.5 text-left transition ${
        selected
          ? 'border-primary bg-primary/10 ring-2 ring-primary/30 shadow-chip'
          : 'border-field-border/60 bg-white/60 shadow-chip-sm hover:border-primary/50 hover:bg-white'
      }`}
    >
      <span className="flex flex-col">
        <span className="text-base font-bold text-navy">{choice.label}</span>
        <span className="text-base text-placeholder">{choice.description}</span>
      </span>
      <img src={choice.icon} alt="" className="size-8.25" />
    </button>
  );
}
