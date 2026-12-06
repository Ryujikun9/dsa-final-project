import type { CategoryChoice } from '../../../data/incidentReport';

/** Incident category tile, shown as in Figma (static for now). */
export function CategoryOption({ choice }: { choice: CategoryChoice }) {
  return (
    <div className="flex h-15.25 items-center justify-center gap-2.5 rounded-pill border border-field-border bg-white text-base font-bold text-navy shadow-chip">
      <img src={choice.icon} alt="" className={choice.iconClass} />
      {choice.label}
    </div>
  );
}
