import { apiFetchServer, getServerAccessToken } from '@/lib/api/server';

import type { LeisureCollection } from '../types/collection.types';
import type { LeisureItem } from '../types/leisureItem.types';

/**
 * How long a Tempo Livre route waits for its initial data before giving up
 * and letting the browser fetch it (the screens then show their skeleton,
 * as before). Frontend and backend run in the same region, so a healthy
 * call takes a fraction of this.
 */
export const INITIAL_LEISURE_DATA_TIMEOUT_MS = 1500;

/**
 * Data for the first paint of `/app/tempo-livre/**`, fetched on the server
 * with the session's token. `null` on any failure (no session, backend
 * error, timeout): the server data is an optimization, never a reason for
 * the page to fail.
 *
 * Kept in a `.server.ts` file because `@/lib/api/server` pulls in
 * `next/headers`: import it directly, never from a Client Component.
 */
async function fetchInitialLeisureData<T>(path: string): Promise<T | null> {
  // Without a session the `/app` layout redirects anyway: skip the call that
  // would only come back 401. The token read is shared (`React.cache`).
  if (!(await getServerAccessToken())) return null;
  try {
    return await apiFetchServer<T>(path, {
      signal: AbortSignal.timeout(INITIAL_LEISURE_DATA_TIMEOUT_MS),
    });
  } catch {
    return null;
  }
}

/** The item list every Tempo Livre screen shares (fetched by the section layout). */
export function getInitialLeisureItems(): Promise<LeisureItem[] | null> {
  return fetchInitialLeisureData<LeisureItem[]>('/leisure/items');
}

/** The collections Biblioteca lists in "Minhas listas" (fetched by that page only). */
export function getInitialLeisureCollections(): Promise<LeisureCollection[] | null> {
  return fetchInitialLeisureData<LeisureCollection[]>('/leisure/collections');
}
