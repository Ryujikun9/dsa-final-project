import { useEffect, useRef, useState } from 'react';

/** Fast start, gentle finish. */
const easeOutQuint = (t: number) => 1 - (1 - t) ** 5;

/**
 * Returns a number that glides to `target` over `durationMs` whenever `target` changes.
 * A new target mid-animation continues from the current in-between value, so rapid clicks stay smooth.
 * With "reduce motion" turned on in the OS, it jumps straight to the target.
 */
export function useAnimatedNumber(target: number, durationMs: number) {
  const [display, setDisplay] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    const from = current.current;
    if (from === target) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const progress = reduceMotion ? 1 : Math.min(1, (now - start) / durationMs);
      current.current = from + (target - from) * easeOutQuint(progress);
      setDisplay(current.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);

  return display;
}
