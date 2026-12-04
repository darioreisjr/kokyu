import { cache } from 'react';

import { createClient } from '@/lib/supabase/server';

import { ApiError } from './errors';
import { apiRequest, type ApiRequestInit } from './request';
import type { CurrentUser } from './types';

export type CurrentUserServerResult =
  | { status: 'authenticated'; currentUser: CurrentUser }
  | { status: 'unauthenticated' }
  /** A non-401 failure talking to the backend — the caller must never treat this as "show /app anyway". */
  | { status: 'error'; error: unknown };

/**
 * The current session's access token, read from the Supabase session
 * cookie (already refreshed by `proxy.ts` on every request), or `null`
 * without a session. `getSession()` (not `getUser()`) is deliberate: the
 * token is only ever handed to *our own* backend, which independently
 * verifies the JWT — no need for a second round trip to Supabase just to
 * read a token back out of an already-trusted cookie jar.
 *
 * Wrapped in React's `cache()`: the `/app` layout (`/me`) and a section
 * layout loading its initial data render in parallel on the same request,
 * and share one read of the cookie jar.
 */
export const getServerAccessToken = cache(async (): Promise<string | null> => {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.access_token ?? null;
});

/**
 * Server Component/Route Handler helper — calls the backend's `GET /me`
 * with the session's access token, if there is a session.
 */
export async function getCurrentUserServer(): Promise<CurrentUserServerResult> {
  const accessToken = await getServerAccessToken();

  if (!accessToken) {
    return { status: 'unauthenticated' };
  }

  try {
    const currentUser = await apiRequest<CurrentUser>('/me', { accessToken });
    return { status: 'authenticated', currentUser };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return { status: 'unauthenticated' };
    }
    return { status: 'error', error };
  }
}

/**
 * Conservative fallback for `getNavigationFlagsServer()` if the backend
 * can't be reached — only the sections we know are actually finished
 * (matches the backend's own `feature-flags.constants.ts` today). A
 * transient network/backend failure must never be read as "unlock
 * everything"; it stays exactly as locked-down as a normal response
 * that hasn't enabled a section yet. Missing keys default to locked in
 * `applyNavigationFlags`, so this only needs the enabled ones.
 */
const FALLBACK_NAVIGATION_FLAGS: Record<string, boolean> = {
  respiracao: true,
  perfil: true,
  'tempo-livre': true,
};

/**
 * `GET /feature-flags/navigation` — public, no session needed. Drives
 * which sidebar/drawer items render locked ("Em breve") and, in
 * `app/app/layout.tsx`, which `/app/**` routes actually resolve. Falls
 * back to `FALLBACK_NAVIGATION_FLAGS` on any error so a flaky backend
 * degrades to "nothing new unlocks" instead of breaking navigation
 * entirely.
 *
 * Wrapped in React's `cache()`: on a full load both `app/app/layout.tsx` and
 * the section's own layout (`requireUnlockedSection`) ask for the flags, and
 * they share one backend call per request.
 */
export const getNavigationFlagsServer = cache(async (): Promise<Record<string, boolean>> => {
  try {
    const { flags } = await apiRequest<{ flags: Record<string, boolean> }>(
      '/feature-flags/navigation',
    );
    return flags;
  } catch {
    return FALLBACK_NAVIGATION_FLAGS;
  }
});

/**
 * Generic authenticated backend call from a Server Component/Route
 * Handler — attaches the current session's access token automatically.
 * Prefer `getCurrentUserServer()` for `/me` itself; this is for
 * everything else a server-side caller needs (Tempo Livre's initial
 * item list, `features/leisure/services/getInitialLeisureItems.server.ts`).
 */
export async function apiFetchServer<T>(
  path: string,
  init: Omit<ApiRequestInit, 'accessToken'> = {},
): Promise<T> {
  return apiRequest<T>(path, { ...init, accessToken: await getServerAccessToken() });
}
