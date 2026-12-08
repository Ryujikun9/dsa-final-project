import { DEMOGRAPHICS } from '../../../../data/demographics';
import { dashboardOverlayPath } from '../../../../routes';
import { MobileStatCard } from './MobileStatCard';

interface MobileStatCardsProps {
  /** Path of the dashboard these cards sit on. */
  base: string;
}

/**
 * Demographic cards that scroll sideways (Figma Stats carousel). Each card links to the same
 * Demographics path as on desktop; its mobile panel comes with its own Figma frame.
 */
export function MobileStatCards({ base }: MobileStatCardsProps) {
  return (
    <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
      {DEMOGRAPHICS.map((stat) => (
        <MobileStatCard key={stat.key} stat={stat} to={`${dashboardOverlayPath(base, 'demographics')}?view=${stat.key}`} />
      ))}
    </div>
  );
}
