import { POPULATION_GROUPS, TOTAL_RESIDENTS } from '../../../../data/demographics';
import type { DemographicKey, PopulationGroup } from '../../../../types/dashboard';
import { DEMOGRAPHIC_APPEARANCE } from '../../demographicAppearance';
import { polar, ringSegment } from './donutGeometry';

interface PopulationDonutProps {
  /** Group drawn in full color. 'population' (the overview) draws every group in full color. */
  focus: DemographicKey;
  centerLabel: string;
}

// Chart geometry (Figma: 280px donut, 156px hole). The viewBox leaves room for the labels.
const CX = 210;
const CY = 170;
const OUTER = 140;
const INNER = 78;
const LABEL_RADIUS = 152;

/** Slice angles, computed once from the mock data. */
const SLICES = POPULATION_GROUPS.reduce<{ group: PopulationGroup; start: number; end: number; mid: number }[]>(
  (list, group) => {
    const start = list.at(-1)?.end ?? 0;
    const end = start + (group.count / TOTAL_RESIDENTS) * 360;
    return [...list, { group, start, end, mid: (start + end) / 2 }];
  },
  [],
);

/** Donut of the barangay population, drawn from POPULATION_GROUPS so slices match the numbers. */
export function PopulationDonut({ focus, centerLabel }: PopulationDonutProps) {
  const overview = focus === 'population';

  const words = centerLabel.toUpperCase().split(' ');
  const lineHeight = 24;
  const firstLineY = CY - ((words.length - 1) * lineHeight) / 2;

  return (
    <svg viewBox="0 0 520 340" className="h-93.5 w-143 shrink-0 overflow-visible" role="img" aria-label="Share of the barangay population">
      {SLICES.map(({ group, start, end }) => (
        <path
          key={group.key}
          d={ringSegment(CX, CY, OUTER, INNER, start, end)}
          className={`${DEMOGRAPHIC_APPEARANCE[group.key].fill} ${overview || group.key === focus ? '' : 'opacity-25'}`}
        />
      ))}
      <circle cx={CX} cy={CY} r={INNER} className="fill-white" />
      <text className="fill-black text-xl font-bold" textAnchor="middle" dominantBaseline="central">
        {words.map((word, index) => (
          <tspan key={word} x={CX} y={firstLineY + index * lineHeight}>
            {word}
          </tspan>
        ))}
      </text>
      {SLICES.map(({ group, mid }) => {
        const point = polar(CX, CY, LABEL_RADIUS, mid);
        const cos = Math.cos((mid * Math.PI) / 180);
        const anchor = cos > 0.2 ? 'start' : cos < -0.2 ? 'end' : 'middle';
        return (
          <text key={group.key} x={point.x} y={point.y} textAnchor={anchor} dominantBaseline="central" className="fill-black text-xs font-bold">
            {group.chartLabel}
          </text>
        );
      })}
    </svg>
  );
}
