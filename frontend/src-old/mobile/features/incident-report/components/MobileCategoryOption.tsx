import type { CategoryChoice } from '../../../../data/incidentReport';
import type { IncidentCategory } from '../../../../features/incident-report/types';

/** Mobile size of each desktop category icon, scaled the same way so the icons keep their proportions. */
const ICON_CLASS: Record<IncidentCategory, string> = {
  fire: 'h-5.25 w-4',
  crime: 'size-8.25 -my-1.5',
  medical: 'size-5.75',
  rescue: 'size-6',
  utility: 'size-6.75',
  other: 'size-5.75',
};

/** Incident category tile, static like the desktop tile. */
export function MobileCategoryOption({ choice }: { choice: CategoryChoice }) {
  return (
    <div className="flex h-mobile-category items-center justify-center gap-1.5 rounded-pill border border-field-border bg-white text-xs font-bold text-navy shadow-chip">
      <img src={choice.icon} alt="" className={ICON_CLASS[choice.value]} />
      {choice.label}
    </div>
  );
}
