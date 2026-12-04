import * as React from 'react';
import type { ReactNode, ViewTransitionProps } from 'react';

function PassthroughViewTransition({ children }: ViewTransitionProps): ReactNode {
  return children ?? null;
}

/**
 * React's `<ViewTransition>`, or a passthrough when the running React
 * doesn't ship it. The App Router renders with the React canary bundled
 * in Next, which has it; Vitest and Storybook run the stable `react`
 * package, which doesn't, and rendering `undefined` there would crash.
 * Without the component (or without browser support for the View
 * Transitions API) the content simply swaps with no animation.
 */
export const ViewTransition: React.ComponentType<ViewTransitionProps> =
  (React as { ViewTransition?: React.ComponentType<ViewTransitionProps> }).ViewTransition ??
  PassthroughViewTransition;
