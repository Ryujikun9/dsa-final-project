import { useCallback, useEffect, useRef, useState, type FocusEvent } from 'react';

interface AutoCarouselOptions {
  /** Time each slide stays before the next one, in ms. */
  intervalMs?: number;
  /** Length of the fade out (and fade in), in ms. Keep it in step with the CSS duration. */
  fadeMs?: number;
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Looping carousel that moves to the next slide on its own and fades between slides.
 * - Every `intervalMs` it fades out, switches slide, and fades back in.
 * - The arrows (previous / next) still work; using them restarts the countdown, so a slide picked by hand stays the full time.
 * - It pauses while the pointer is over the card or focus is inside it, so people can read and click.
 * - With "reduce motion" turned on in the system settings, slides switch without the fade.
 */
export function useAutoCarousel(count: number, { intervalMs = 4000, fadeMs = 300 }: AutoCarouselOptions = {}) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  /** Changes on every manual step, to restart the countdown. */
  const [restart, setRestart] = useState(0);
  const fadeTimer = useRef<number | undefined>(undefined);

  const go = useCallback(
    (delta: number) => {
      if (count < 2) return;
      window.clearTimeout(fadeTimer.current);
      const move = () => setIndex((current) => (current + delta + count) % count);
      if (prefersReducedMotion()) {
        move();
        setVisible(true);
        return;
      }
      setVisible(false);
      fadeTimer.current = window.setTimeout(() => {
        move();
        setVisible(true);
      }, fadeMs);
    },
    [count, fadeMs],
  );

  const paused = hovered || focused;

  useEffect(() => {
    if (paused || count < 2) return;
    const timer = window.setInterval(() => go(1), intervalMs);
    return () => window.clearInterval(timer);
  }, [paused, count, intervalMs, go, restart]);

  useEffect(() => () => window.clearTimeout(fadeTimer.current), []);

  const step = (delta: number) => {
    go(delta);
    setRestart((value) => value + 1);
  };

  return {
    /** Current slide (always inside 0..count-1). */
    index: count > 0 ? index % count : 0,
    /** False during the fade out; use it for the slide's opacity. */
    visible,
    /** True while hovered or focused (auto-advance stopped). */
    paused,
    previous: () => step(-1),
    next: () => step(1),
    /** Spread on the carousel's outer element to pause on hover and keyboard focus. */
    pauseProps: {
      onMouseEnter: () => setHovered(true),
      onMouseLeave: () => setHovered(false),
      onFocus: () => setFocused(true),
      onBlur: (event: FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      },
    },
  };
}
