/**
 * Transition types the auth screens put on their links (`transitionTypes`
 * on `KokyuLink`/`next/link`), read by `AuthTransition` to pick the
 * animation. Navigations without a type (browser back/forward, the
 * redirect after signing in) swap screens with no animation.
 */
export const authTransitionType = {
  /** Crossing into the sign-up flow: the new screen arrives from the end. */
  toSignUp: 'auth-to-sign-up',
  /** Crossing back into the sign-in flow: the new screen arrives from the start. */
  toSignIn: 'auth-to-sign-in',
  /** Within the sign-in flow (login ↔ forgot/reset password): a discreet drift. */
  micro: 'auth-micro',
} as const;

export type AuthTransitionType = (typeof authTransitionType)[keyof typeof authTransitionType];
