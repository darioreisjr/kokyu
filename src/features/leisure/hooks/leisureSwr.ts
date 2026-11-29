'use client';

import { useSyncExternalStore } from 'react';
import useSWR, { type SWRConfiguration, type SWRResponse } from 'swr';

import {
  getLeisureDataVersion,
  invalidateLeisureData,
  subscribeLeisureDataVersion,
} from '../services/leisureCache';

export type LoadStatus = 'loading' | 'ready' | 'error';

/**
 * Base cache keys for every Tempo Livre read. The item list in particular
 * is shared by Para depois, Biblioteca, Lugares, Hobbies, Hoje,
 * Planejamento, Notas and Histórico: one cache entry means switching
 * between those tabs renders the list straight away (and revalidates in
 * the background) instead of showing a skeleton and fetching it again.
 */
export const leisureKeys = {
  items: ['leisure/items'],
  item: (id: string) => ['leisure/item', id],
  plan: (startKey: string, endKey: string) => ['leisure/plan', startKey, endKey],
  planForDate: (dateKey: string) => ['leisure/plan/date', dateKey],
  planEntry: (id: string) => ['leisure/plan/entry', id],
  archivedPlan: ['leisure/plan/archived'],
  history: ['leisure/history'],
  notes: ['leisure/notes'],
  note: (id: string) => ['leisure/note', id],
  collections: ['leisure/collections'],
} satisfies Record<string, string[] | ((...args: string[]) => string[])>;

/**
 * Same refresh triggers the hand-rolled hooks had — when a screen mounts
 * (now answered from cache first) and on `reload()` — never just because
 * the window regained focus or the network came back. `keepPreviousData`
 * keeps what's on screen while a refresh after a write is in flight,
 * instead of flashing the skeleton.
 */
const leisureSwrOptions: SWRConfiguration = {
  revalidateOnFocus: false,
  revalidateOnReconnect: false,
  keepPreviousData: true,
};

/**
 * `useSWR` keyed on `baseKey` plus the Tempo Livre data version (see
 * `services/leisureCache.ts`): a write anywhere in the feature moves every
 * key to a new version, so nothing cached before it is shown again.
 * `null` skips the fetch (the hook stays `loading`).
 */
export function useLeisureSWR<T>(baseKey: string[] | null, fetcher: () => Promise<T>) {
  const version = useSyncExternalStore(
    subscribeLeisureDataVersion,
    getLeisureDataVersion,
    getLeisureDataVersion,
  );
  return useSWR(baseKey ? [...baseKey, version] : null, fetcher, leisureSwrOptions);
}

/** Refetches every Tempo Livre read on screen (same as after a write). */
export const reloadLeisureData = invalidateLeisureData;

/**
 * `loading` until every source has data, `error` when any of them failed
 * before ever loading (a failed background refresh keeps showing the data
 * already on screen), `ready` otherwise.
 */
export function combineLoadStatus(
  ...responses: Array<Pick<SWRResponse<unknown>, 'data' | 'error'>>
): LoadStatus {
  if (responses.some((response) => response.error !== undefined && response.data === undefined)) {
    return 'error';
  }
  if (responses.some((response) => response.data === undefined)) return 'loading';
  return 'ready';
}
