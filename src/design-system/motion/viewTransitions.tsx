import GlobalStyles from '@mui/material/GlobalStyles';

import { duration, easing } from '../tokens/primitives/motion';

/**
 * `view-transition-class` names for route-level view transitions. Generic
 * on purpose (the design system knows nothing about which screens use
 * them): a feature maps its own transition types to these classes in the
 * `enter`/`exit` props of `<ViewTransition>`.
 */
export const viewTransitionClass = {
  /** Whole-screen slide where the new screen arrives from the inline end (e.g. login → sign up). */
  slideFromEnd: 'kokyu-vt-slide-from-end',
  /** Whole-screen slide where the new screen arrives from the inline start (e.g. sign up → login). */
  slideFromStart: 'kokyu-vt-slide-from-start',
  /** Discreet diagonal drift between screens of the same flow. */
  drift: 'kokyu-vt-drift',
  /** Plain crossfade: used when motion is reduced or page transitions are turned off. */
  fade: 'kokyu-vt-fade',
} as const;

export type ViewTransitionClassName =
  (typeof viewTransitionClass)[keyof typeof viewTransitionClass];

/** How far a whole-screen slide travels, as a share of the screen width. */
const SLIDE_PERCENT = 6;
/** Deliberately smaller than `SLIDE_PERCENT`: the drift should read as subtle. */
const DRIFT_PERCENT = 3;

const fadeDuration = `${Number.parseFloat(duration.slower) / 2}ms`;

function slide(className: string, enterFrom: string, exitTo: string) {
  return {
    [`::view-transition-old(.${className})`]: {
      animation: `${duration.slower} ${easing.exit} both kokyu-vt-out`,
      '--kokyu-vt-offset': exitTo,
    },
    [`::view-transition-new(.${className})`]: {
      animation: `${duration.slower} ${easing.enter} both kokyu-vt-in`,
      '--kokyu-vt-offset': enterFrom,
    },
  };
}

/**
 * Keyframes and pseudo-element rules for every class in
 * `viewTransitionClass`, built from the motion tokens. Render it once in
 * the tree that uses route view transitions.
 *
 * The root snapshot is not animated: only the named element of the
 * transition moves, the rest of the page swaps in place. The overlay the
 * browser draws during a transition doesn't intercept clicks.
 */
export function ViewTransitionStyles() {
  return (
    <GlobalStyles
      styles={{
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
        ...slide(viewTransitionClass.slideFromEnd, `${SLIDE_PERCENT}% 0`, `${-SLIDE_PERCENT}% 0`),
        ...slide(viewTransitionClass.slideFromStart, `${-SLIDE_PERCENT}% 0`, `${SLIDE_PERCENT}% 0`),
        ...slide(
          viewTransitionClass.drift,
          `${DRIFT_PERCENT}% ${-DRIFT_PERCENT}%`,
          `${-DRIFT_PERCENT}% ${DRIFT_PERCENT}%`,
        ),
        [`::view-transition-old(.${viewTransitionClass.fade})`]: {
          animation: `${fadeDuration} ${easing.exit} both kokyu-vt-fade-out`,
        },
        [`::view-transition-new(.${viewTransitionClass.fade})`]: {
          animation: `${fadeDuration} ${easing.enter} both kokyu-vt-fade-in`,
        },
      }}
    />
  );
}
