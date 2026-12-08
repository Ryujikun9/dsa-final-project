import type { CSSProperties } from 'react';
import { useAnimatedNumber } from '../../../lib/useAnimatedNumber';

interface ReadinessRingProps {
  /** Readiness from 0 to 100. */
  percent: number;
}

/** How long the ring and the number take to reach a new value. */
const ANIMATION_MS = 800;

/**
 * Go-Bag readiness ring. The outer circle is a conic gradient (.readiness-ring in index.css) filled
 * clockwise from 12 o'clock; the white circle on top leaves only the ring visible.
 * One animated value drives both the arc and the number, so they always move together.
 */
export function ReadinessRing({ percent }: ReadinessRingProps) {
  const target = Math.min(100, Math.max(0, percent));
  const shown = useAnimatedNumber(target, ANIMATION_MS);
  const complete = Math.round(target) === 100;

  return (
    <div
      role="progressbar"
      aria-label="Go-Bag readiness"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(target)}
      style={{ '--ring-progress': `${shown}%` } as CSSProperties}
      className="readiness-ring flex h-31 w-27.75 shrink-0 items-center justify-center rounded-full shadow-inset"
    >
      <div className="flex h-21.5 w-19.25 flex-col items-center justify-center rounded-full bg-white font-display text-black">
        <span className="text-2xl leading-6 font-extrabold tabular-nums">{Math.round(shown)}%</span>
        <span
          className={`text-xs leading-4.5 font-medium transition-colors duration-500 ${complete ? 'text-success' : ''}`}
        >
          Ready
        </span>
      </div>
    </div>
  );
}
