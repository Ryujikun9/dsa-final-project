import { SUBMITTED_BANNERS } from '../../../data/incidentReport';
import type { IncidentPriority } from '../types';

/** Banner tones. Figma draws the fill and border at 60% opacity; the text stays solid. */
const TONES: Record<IncidentPriority, string> = {
  critical: 'bg-banner-critical/60 border-banner-critical-line/60 text-banner-critical-ink',
  high: 'bg-banner-high/60 border-warning/60 text-banner-high-ink',
  medium: 'bg-banner-medium/60 border-banner-medium-line/60 text-banner-medium-ink',
  low: 'bg-banner-low/60 border-banner-low-line/60 text-banner-low-ink',
};

/** The only part of the Submitted popup that changes with priority. */
export function PriorityBanner({ priority }: { priority: IncidentPriority }) {
  const { text, icon } = SUBMITTED_BANNERS[priority];
  return (
    <p className={`flex h-12.25 w-full items-center gap-1.75 rounded-pill border pl-10 text-caption font-bold shadow-chip-sm ${TONES[priority]}`}>
      <img src={icon} alt="" className="size-6" />
      {text}
    </p>
  );
}
