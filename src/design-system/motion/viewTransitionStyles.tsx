'use client';

import GlobalStyles from '@mui/material/GlobalStyles';

import { routeTransitionMotion as motion } from '../tokens/semantic/motion';

/**
 * `view-transition-class` names for route-level view transitions. Generic
 * on purpose (the design system knows nothing about which screens use
 * them): a feature maps its own transition types to these classes in the
 * `enter`/`exit` props of `<ViewTransition>`.
 */
export const viewTransitionClass = {
  /** Whole-screen slide where the new screen arrives from the right (e.g. login → sign up). */
  slideFromEnd: 'kokyu-vt-slide-from-end',
  /** Whole-screen slide where the new screen arrives from the left (e.g. sign up → login). */
  slideFromStart: 'kokyu-vt-slide-from-start',
  /** Discreet diagonal drift between screens of the same flow. */
  drift: 'kokyu-vt-drift',
  /** Plain crossfade, for a consumer that still wants a cue with reduced motion. */
  fade: 'kokyu-vt-fade',
} as const;

export type ViewTransitionClassName =
  (typeof viewTransitionClass)[keyof typeof viewTransitionClass];

const negative = (offset: string) => `-${offset}`;

function slide(className: string, enterFrom: string, exitTo: string) {
  return {
    [`::view-transition-old(.${className})`]: {
      animation: `${motion.duration} ${motion.exitEase} both kokyu-vt-out`,
      '--kokyu-vt-offset': exitTo,
    },
    [`::view-transition-new(.${className})`]: {
      animation: `${motion.duration} ${motion.enterEase} both kokyu-vt-in`,
      '--kokyu-vt-offset': enterFrom,
    },
  };
}

const { slideOffset, driftOffset } = motion;

const styles = {
  '@keyframes kokyu-vt-in': {
    from: { opacity: 0, translate: 'var(--kokyu-vt-offset)' },
    to: { opacity: 1, translate: '0 0' },
  },
  '@keyframes kokyu-vt-out': {
    from: { opacity: 1, translate: '0 0' },
    to: { opacity: 0, translate: 'var(--kokyu-vt-offset)' },
  },
  '@keyframes kokyu-vt-fade-in': { from: { opacity: 0 }, to: { opacity: 1 } },
  '@keyframes kokyu-vt-fade-out': { from: { opacity: 1 }, to: { opacity: 0 } },
  '::view-transition': { pointerEvents: 'none' },
  '::view-transition-old(root), ::view-transition-new(root)': { animation: 'none' },
  ...slide(viewTransitionClass.slideFromEnd, `${slideOffset} 0`, `${negative(slideOffset)} 0`),
  ...slide(viewTransitionClass.slideFromStart, `${negative(slideOffset)} 0`, `${slideOffset} 0`),
  ...slide(
    viewTransitionClass.drift,
    `${driftOffset} ${negative(driftOffset)}`,
    `${negative(driftOffset)} ${driftOffset}`,
  ),
  [`::view-transition-old(.${viewTransitionClass.fade})`]: {
    animation: `${motion.fadeDuration} ${motion.exitEase} both kokyu-vt-fade-out`,
  },
  [`::view-transition-new(.${viewTransitionClass.fade})`]: {
    animation: `${motion.fadeDuration} ${motion.enterEase} both kokyu-vt-fade-in`,
  },
};

/**
 * Keyframes and pseudo-element rules for every class in
 * `viewTransitionClass`, built from `routeTransitionMotion`. Render it
 * once, in the highest layout that uses route view transitions: the
 * rules below apply to the whole document while it's mounted.
 *
 * The root snapshot is not animated: only the named element moves, the
 * rest of the page swaps in place. `pointer-events: none` lets clicks
 * through the overlay to unnamed content only; the animated element
 * itself doesn't receive clicks until its transition ends (keyboard input
 * is unaffected).
 *
 * The global `prefers-reduced-motion` rule in `app/globals.css` doesn't
 * reach `::view-transition-*` pseudo-elements: when motion is reduced
 * the consumer maps every type to `'none'` (or to `fade`).
 */
export function ViewTransitionStyles() {
  return <GlobalStyles styles={styles} />;
}
