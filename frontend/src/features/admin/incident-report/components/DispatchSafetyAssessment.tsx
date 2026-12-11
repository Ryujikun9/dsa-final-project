import { SAFETY_LEVELS, safetyLevelFor, type SafetyLevel } from '../../../../data/admin/dispatchSafety';
import { useWeather } from '../../../dashboard/weatherStore';

const TONES: Record<SafetyLevel, { badge: string; card: string; ink: string; tag: string }> = {
  green: {
    badge: 'border-safety-green bg-safety-green text-white',
    card: 'border-safety-green bg-safety-green-bg',
    ink: 'text-safety-green-ink',
    tag: 'border-safety-green bg-safety-green-bg text-safety-green-tag',
  },
  orange: {
    badge: 'border-safety-orange bg-safety-orange text-white',
    card: 'border-safety-orange bg-safety-orange-bg',
    ink: 'text-safety-orange-ink',
    tag: 'border-safety-orange bg-safety-orange-bg text-safety-orange-tag',
  },
  red: {
    badge: 'border-safety-red bg-safety-red text-white',
    card: 'border-safety-red bg-safety-red-bg',
    ink: 'text-safety-red-ink',
    tag: 'border-safety-red bg-safety-red-bg text-safety-red-tag',
  },
};

/**
 * Section 6 of View Report (Figma 2263:14422 / 2263:14423): GREEN, ORANGE or RED from the live
 * rainfall and wind, with the matching advice for responders.
 */
export function DispatchSafetyAssessment() {
  const { conditions, source } = useWeather();
  const level = safetyLevelFor(conditions.rainfallMm, conditions.windKph);
  const meta = SAFETY_LEVELS[level];
  const tone = TONES[level];

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center gap-4">
        <span className="text-label font-semibold text-review-heading">Weather Condition:</span>
        <span className={`flex h-10 items-center rounded-pill border px-5.5 font-heading text-subtitle font-bold ${tone.badge}`}>
          {meta.badge}
        </span>
        {source !== 'live' && (
          <span className="text-caption text-review-caption">
            {source === 'loading' ? 'Loading live weather…' : 'Sample data (live weather unavailable)'}
          </span>
        )}
      </div>
      <div className={`flex flex-col gap-3 rounded-pill border px-8 py-5 ${tone.card}`}>
        <p className={`font-heading text-card-title ${tone.ink}`}>{meta.title}</p>
        <p className="text-card-title font-normal text-black">{meta.advice}</p>
        <p className={`text-body font-bold tabular-nums ${tone.ink}`}>
          Rainfall: {conditions.rainfallMm.toFixed(1)} mm/hr • Wind: {conditions.windKph} km/h
        </p>
        <span className={`mt-1 flex h-10 w-fit items-center rounded-pill border px-5.5 font-heading text-subtitle font-bold ${tone.tag}`}>
          {meta.verdict}
        </span>
      </div>
    </div>
  );
}
