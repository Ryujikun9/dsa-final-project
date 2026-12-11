import type { DemographicView } from '../../../../types/dashboard';
import { DEMOGRAPHIC_APPEARANCE } from '../../demographicAppearance';

interface DemographicTabProps {
  view: DemographicView;
  active: boolean;
  onSelect: () => void;
}

/** One of the four colored tabs at the top of the Demographics panel. */
export function DemographicTab({ view, active, onSelect }: DemographicTabProps) {
  const look = DEMOGRAPHIC_APPEARANCE[view.key];
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onSelect}
      className={`flex h-16.75 w-demo-tab cursor-pointer items-center gap-4 rounded-card border border-black/4 pr-4 pl-5 text-left text-card-title leading-4.5 font-bold text-card shadow-card transition-[filter] hover:brightness-110 ${look.bg}`}
    >
      <img src={look.icon} alt="" className="size-10 shrink-0" />
      {view.tabLabel}
    </button>
  );
}
