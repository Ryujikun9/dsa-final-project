import type { CategoryChoice } from '../../../data/incidentReport';

interface CategoryOptionProps {
  choice: CategoryChoice;
  selected?: boolean;
  onSelect?: () => void;
}

/** Interactive incident category tile. */
export function CategoryOption({ choice, selected = false, onSelect }: CategoryOptionProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex h-15.25 cursor-pointer items-center justify-center gap-2.5 rounded-pill border text-base font-bold transition ${
        selected
          ? 'border-primary bg-primary/10 text-primary ring-2 ring-primary/30 shadow-chip'
          : 'border-field-border bg-white text-navy shadow-chip hover:border-primary/60'
      }`}
    >
      <img src={choice.icon} alt="" className={choice.iconClass} />
      {choice.label}
    </button>
  );
}
