/** Kokyu Design System — motion tokens. */
export const duration = {
  instant: '0ms',
  fast: '150ms',
  normal: '200ms',
  slow: '360ms',
  /** Whole-screen transitions (route view transitions, panel swaps) — longer than any single-element feedback duration. */
  slower: '480ms',
} as const;

/**
 * One curve for everything that responds or arrives — a quick start
 * that settles softly. `exit` is the only exception (things leaving
 * accelerate away). `enter`/`emphasized` stay as aliases so existing
 * call sites keep compiling while reading the same curve.
 */
const KOKYU_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

export const easing = {
  standard: KOKYU_EASE,
  enter: KOKYU_EASE,
  exit: 'cubic-bezier(0.4, 0, 1, 1)',
  emphasized: KOKYU_EASE,
} as const;

export type DurationToken = keyof typeof duration;
export type EasingToken = keyof typeof easing;

/**
 * Cubic-bezier control points for Motion's `ease` transition option,
 * which wants a numeric tuple rather than the CSS strings above.
 * `standard` mirrors `easing.standard` exactly (same curve, JS-array
 * form); `organic` is a new, symmetric ease-in-out — the asymmetric
 * UI curves above are tuned for one-shot feedback and read as
 * mechanical when looped continuously (breathing, drifting particles).
 */
export const motionEasing = {
  standard: [0.22, 1, 0.36, 1],
  /** Mirrors `easing.enter` — content arriving on screen. */
  enter: [0.22, 1, 0.36, 1],
  /** Mirrors `easing.exit` — content leaving the screen. */
  exit: [0.4, 0, 1, 1],
  organic: [0.45, 0.05, 0.55, 0.95],
} as const;

/**
 * Raw duration scale, in seconds, for continuous/looping decorative
 * motion — an order of magnitude longer than `duration` above, which
 * is in milliseconds for one-shot CSS `transition-duration` use.
 */
export const ambientDuration = {
  short: 4,
  medium: 6,
  long: 9,
  extraLong: 14,
} as const;

export type MotionEasingToken = keyof typeof motionEasing;
export type AmbientDurationToken = keyof typeof ambientDuration;

/** Converts a `duration.*` ms-string (e.g. `'320ms'`) to seconds for Motion. */
export function msToSeconds(msValue: string): number {
  return Number.parseFloat(msValue) / 1000;
}
