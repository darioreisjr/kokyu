import type { ReactNode } from 'react';

import { AuthTransition } from '@/features/auth';

/**
 * Shared by every auth screen (login, create account, forgot and reset
 * password). Server Component — its only job is handing `children` to
 * `AuthTransition`, the one Client Component that owns the view
 * transition between the screens.
 */
export default function AuthRouteGroupLayout({ children }: { children: ReactNode }) {
  return <AuthTransition>{children}</AuthTransition>;
}
