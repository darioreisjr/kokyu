'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, type ReactNode, type ViewTransitionClassPerType } from 'react';

import { ViewTransition } from '@/design-system/motion/ViewTransition';
import {
  viewTransitionClass,
  ViewTransitionStyles,
} from '@/design-system/motion/viewTransitionStyles';
import { useEffectiveReducedMotion } from '@/design-system/providers/MotionPreferenceProvider';
import { usePreferences } from '@/features/settings/providers/PreferencesProvider';

import { authTransitionType } from '../../constants/authTransitionTypes';

/** Generous upper bound on how many paints `focusNewHeading` will keep re-asserting focus for. */
const FOCUS_RETRY_FRAME_BUDGET = 15;

/** Whether focus was lost (nobody else, e.g. the user or a password manager, has taken it). */
function focusIsLost(): boolean {
  const active = document.activeElement;
  return !active || active === document.body || !active.isConnected;
}

/**
 * Focuses the new screen's `#auth-heading` and returns a cancel function.
 *
 * Only one screen is ever in the DOM (the outgoing one survives only as the
 * browser's view-transition snapshot), so `#auth-heading` already is the
 * new screen's heading. A single deferred `.focus()` measured flaky in
 * practice (some navigations need more paints before the old focus target
 * is gone), so this retries on the next frames while focus is still lost,
 * up to a budget — never pulling focus back from something that took it.
 */
function focusNewHeading(): () => void {
  let attemptsLeft = FOCUS_RETRY_FRAME_BUDGET;
  let frame = 0;

  function attempt() {
    attemptsLeft -= 1;
    const heading = document.getElementById('auth-heading');
    if (heading && document.activeElement !== heading) heading.focus();
    if (attemptsLeft <= 0) return;

    frame = requestAnimationFrame(() => {
      if (!heading || focusIsLost()) attempt();
    });
  }

  frame = requestAnimationFrame(attempt);
  return () => cancelAnimationFrame(frame);
}

type TransitionClassMap = ViewTransitionClassPerType;

/**
 * Which view-transition class each auth transition type gets, for the
 * screen arriving (`enter`) and the one leaving (`exit`). With
 * `animate` off (reduced motion, or "Transições entre páginas" turned off)
 * no type animates: the screens swap instantly. Untyped navigations
 * (`default`) never animate.
 */
export function getAuthTransitionClasses(animate: boolean): {
  enter: TransitionClassMap;
  exit: TransitionClassMap;
} {
  const classes: TransitionClassMap = animate
    ? {
        [authTransitionType.toSignUp]: viewTransitionClass.slideFromEnd,
        [authTransitionType.toSignIn]: viewTransitionClass.slideFromStart,
        [authTransitionType.micro]: viewTransitionClass.drift,
        default: 'none',
      }
    : {
        [authTransitionType.toSignUp]: 'none',
        [authTransitionType.toSignIn]: 'none',
        [authTransitionType.micro]: 'none',
        default: 'none',
      };

  return { enter: classes, exit: classes };
}

/**
 * Lives in `app/(auth)/layout.tsx` (which persists across the auth
 * screens) and animates the swap between them with React's
 * `<ViewTransition>`, keyed on the pathname so each screen enters and
 * exits as its own boundary.
 *
 * The browser snapshots the outgoing screen before React commits the new
 * one, so there is only ever one screen in the DOM: no duplicated form,
 * no duplicated `#auth-heading`, no horizontal overflow mid-animation
 * (the old `AnimatePresence` kept both trees mounted and the exiting one
 * already rendered the new route's children).
 *
 * The animation comes from the transition type each link puts on its
 * navigation (`authTransitionType`): crossing between sign-in and sign-up
 * slides the whole screen; login ↔ forgot/reset password drifts subtly.
 * As the "Transições entre páginas" setting (Settings → Navegação) says,
 * the swap doesn't animate when that setting is off or when the system
 * (or the app's own "Reduzir movimento") asks for less motion.
 */
export function AuthTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { preferences } = usePreferences();
  const animate = !useEffectiveReducedMotion() && preferences.navigation.transitions;
  const { enter, exit } = getAuthTransitionClasses(animate);

  // Move focus to the new screen's heading after every navigation inside
  // the auth group — never on first load, when nothing changed screen.
  const focusedPathname = useRef(pathname);
  useEffect(() => {
    if (focusedPathname.current === pathname) return;
    focusedPathname.current = pathname;
    return focusNewHeading();
  }, [pathname]);

  return (
    <>
      <ViewTransitionStyles />
      <ViewTransition key={pathname} enter={enter} exit={exit} default="none">
        <div style={{ minHeight: '100dvh' }}>{children}</div>
      </ViewTransition>
    </>
  );
}
