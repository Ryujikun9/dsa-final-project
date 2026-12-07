import { Link } from 'react-router';
import type { DemographicKey, DemographicStat } from '../../../types/dashboard';
import { DEMOGRAPHIC_APPEARANCE } from '../demographicAppearance';

/** The PWD glyph fills more of its box than the others, so it is drawn smaller to look balanced. */
const ICON_SIZE: Record<DemographicKey, string> = {
  population: 'size-16',
  senior: 'size-16',
  pwd: 'size-13',
  pregnant: 'size-16',
};

interface DemographicCardProps {
  stat: DemographicStat;
  to: string;
}

/**
 * One demographic card. Every card shares the same height, padding, icon box and type
 * sizes, so labels and numbers line up across the row.
 */
export function DemographicCard({ stat, to }: DemographicCardProps) {
  const look = DEMOGRAPHIC_APPEARANCE[stat.key];
  return (
    <Link
      to={to}
      className={`flex h-stat-card items-center gap-2 rounded-card border border-black/4 py-3 pr-2 pl-3 text-card shadow-card transition-[filter] hover:brightness-110 ${look.bg}`}
    >
      {/* Same 64px slot for every card, so the text still starts at the same position. */}
      <span className="flex size-16 shrink-0 items-center justify-center">
        <img src={look.icon} alt="" className={`object-contain ${ICON_SIZE[stat.key]}`} />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-stat-label leading-none font-bold">{stat.label}</span>
        <span className="text-stat-value leading-stat font-bold tabular-nums">{stat.value.toLocaleString('en-US')}</span>
      </span>
    </Link>
  );
}
