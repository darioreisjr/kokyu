import { apiFetchServer, getServerAccessToken } from '@/lib/api/server';

import type { LeisureItem } from '../types/leisureItem.types';

/**
 * How long the Tempo Livre layout waits for the item list before giving up
 * and letting the browser fetch it (the screens then show their skeleton,
 * as before). Frontend and backend run in the same region, so a healthy
 * call takes a fraction of this.
 */
export const INITIAL_LEISURE_ITEMS_TIMEOUT_MS = 1500;

/**
 * The item list for the first paint of `/app/tempo-livre/**`, fetched on the
 * server with the session's token. `null` on any failure (no session,
 * backend error, timeout): the server data is an optimization, never a
 * reason for the page to fail.
 *
 * Split into a `.server.ts` file because `@/lib/api/server` pulls in
 * `next/headers`: import it directly, never from a Client Component.
 */
export async function getInitialLeisureItems(): Promise<LeisureItem[] | null> {
  // Without a session the `/app` layout redirects anyway: skip the call that
  // would only come back 401. The token read is shared (`React.cache`).
  if (!(await getServerAccessToken())) return null;
  try {
    return await apiFetchServer<LeisureItem[]>('/leisure/items', {
      signal: AbortSignal.timeout(INITIAL_LEISURE_ITEMS_TIMEOUT_MS),
    });
  } catch {
    return null;
  }
}
