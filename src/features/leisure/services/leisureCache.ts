import { apiFetchClient, type ClientRequestInit } from '@/lib/api/client';

import { INITIAL_LEISURE_DATA_VERSION } from '../constants/leisureSwrKeys';

/**
 * Version of every Tempo Livre read cached by the hooks (it's part of each
 * SWR key, see `hooks/leisureSwr.ts`). Bumping it makes every screen
 * refetch, and makes data cached by screens that aren't open anymore
 * unreachable — so after a write nobody is shown a list from before it,
 * while switching tabs without writing still renders from cache.
 */
let version = INITIAL_LEISURE_DATA_VERSION;
const listeners = new Set<() => void>();
let bumpScheduled = false;

/**
 * Marks every cached Tempo Livre read as outdated. Calls in the same turn
 * collapse into one bump (one refetch): a write followed by the screen's
 * own `reload()` costs a single round trip, as before.
 */
export function invalidateLeisureData(): void {
  if (bumpScheduled) return;
  bumpScheduled = true;
  setTimeout(() => {
    bumpScheduled = false;
    version += 1;
    for (const listener of listeners) listener();
  }, 0);
}

export function subscribeLeisureDataVersion(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getLeisureDataVersion(): number {
  return version;
}

/**
 * `apiFetchClient` for the Tempo Livre services: any successful write
 * (anything but GET) invalidates the cached reads.
 */
export async function leisureApiFetch<T>(
  path: string,
  options: ClientRequestInit = {},
): Promise<T> {
  const result = await apiFetchClient<T>(path, options);
  const method = (options.method ?? (options.body !== undefined ? 'POST' : 'GET')).toUpperCase();
  if (method !== 'GET') invalidateLeisureData();
  return result;
}
