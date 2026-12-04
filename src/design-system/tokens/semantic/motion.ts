import { ambientDuration, duration, easing, motionEasing, msToSeconds } from '../primitives/motion';

export interface AmbientMotionToken {
  /** Seconds — matches Motion's `transition.duration` unit. */
  duration: number;
  ease: (typeof motionEasing)['organic'];
}

/**
 * Semantic motion tokens for continuous, decorative animation loops —
 * the ambient counterpart to `duration`/`easing` (which are for
 * one-shot UI feedback). Each name describes *what* is animating, not
 * the raw numbers, so a slower/faster feel can be tuned in one place.
 */
export const ambientMotion = {
  /** The central breathing orb's scale/opacity pulse. */
  breath: { duration: ambientDuration.medium, ease: motionEasing.organic },
  /** Base duration particles drift around before looping. */
  particle: { duration: ambientDuration.long, ease: motionEasing.organic },
  /** How long the Nichirin slash waits between passes. */
  slashCycle: { duration: ambientDuration.extraLong, ease: motionEasing.organic },
} as const satisfies Record<string, AmbientMotionToken>;

/**
 * Whole-panel transitions animated with Motion (e.g. switching sections in
 * Settings). `enterEase`/`exitEase` mirror the CSS `easing.enter`/
 * `easing.exit` tokens (Motion needs the array form) so entering and
 * leaving content don't share one curve. Route changes use
 * `routeTransitionMotion` (View Transitions) instead.
 */
export const pageTransitionMotion = {
  duration: msToSeconds(duration.slower),
  enterEase: motionEasing.enter,
  exitEase: motionEasing.exit,
} as const;

/**
 * Route-level view transitions (`design-system/motion/viewTransitionStyles`).
 * Offsets are relative to the animated element's own box: a whole-screen
 * slide travels `slideOffset` horizontally; the discreet drift moves
 * `driftOffset` on both axes. `fadeDuration` is the reduced-motion swap.
 */
export const routeTransitionMotion = {
  duration: duration.slower,
  fadeDuration: duration.normal,
  enterEase: easing.enter,
  exitEase: easing.exit,
  slideOffset: '6%',
  driftOffset: '3%',
} as const;

/** The sidebar's expand/collapse width transition — quick and discreet, never a whole-screen change. */
export const sidebarCollapseMotion = {
  duration: msToSeconds(duration.fast),
  ease: motionEasing.standard,
} as const;
