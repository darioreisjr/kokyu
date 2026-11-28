'use client';

import { domAnimation, LazyMotion, m } from 'framer-motion';
import type { ReactNode } from 'react';

import { useEffectiveReducedMotion } from '@/design-system/providers/MotionPreferenceProvider';
import type { ColorScale } from '@/design-system/tokens/primitives/colors';
import { duration, motionEasing, msToSeconds } from '@/design-system/tokens/primitives/motion';

export interface RecoveryOrbProps {
  /** The ember's color family — kept on the wrapper as a data attribute for styling hooks and tests. */
  color: ColorScale;
  /** The ink rings it settles (see `AuthVisualPanel`'s `InkRings`). */
  children?: ReactNode;
  /**
   * Storybook-only override — `useReducedMotion()` caches its first
   * `matchMedia` read for the session (see `AuthTransition`), so a
   * story forces the reduced state deterministically instead.
   */
  reducedMotion?: boolean;
}

/**
 * The `/forgot-password` variant of the auth panel's rings: a one-shot
 * "recompose" entrance — they start a little smaller and fainter, as if
 * the rhythm had scattered, then settle into place, echoing "recuperar o
 * ritmo". It plays once and stops; nothing loops.
 */
export function RecoveryOrb({ color, children, reducedMotion }: RecoveryOrbProps) {
  const shouldReduceMotion = useEffectiveReducedMotion(reducedMotion);

  return (
    <LazyMotion features={domAnimation}>
      <m.div
        data-ember={color[400]}
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: msToSeconds(shouldReduceMotion ? duration.normal : duration.slower),
          ease: motionEasing.enter,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}
