'use client';

import type { ReactNode } from 'react';
import { SWRConfig, unstable_serialize } from 'swr';

import { INITIAL_LEISURE_DATA_VERSION, leisureKeys } from '../../constants/leisureSwrKeys';
import type { LeisureCollection } from '../../types/collection.types';
import type { LeisureItem } from '../../types/leisureItem.types';

export interface LeisureInitialDataProps {
  /** The item list fetched on the server, or `null` when it couldn't be. */
  items?: LeisureItem[] | null;
  /** The collections fetched on the server, or `null` when they couldn't be. */
  collections?: LeisureCollection[] | null;
  children: ReactNode;
}

/** The SWR key `useLeisureSWR(leisureKeys.items)` reads on a fresh page load. */
export const initialLeisureItemsKey = unstable_serialize([
  ...leisureKeys.items,
  INITIAL_LEISURE_DATA_VERSION,
]);

/** The SWR key `useLeisureSWR(leisureKeys.collections)` reads on a fresh page load. */
export const initialLeisureCollectionsKey = unstable_serialize([
  ...leisureKeys.collections,
  INITIAL_LEISURE_DATA_VERSION,
]);

/**
 * Hands data fetched on the server to SWR as `fallback`, so the screens paint
 * their content instead of a skeleton (SWR still revalidates it in the
 * background after hydration). The section layout passes the item list (Para
 * depois, Biblioteca, Lugares, Hobbies); Biblioteca nests a second one with its
 * collections, and SWR merges a nested `fallback` with the parent's.
 *
 * The keys carry the initial data version: after any write the hooks move to a
 * new version and this data is never shown again.
 */
export function LeisureInitialData({ items, collections, children }: LeisureInitialDataProps) {
  const fallback: Record<string, unknown> = {};
  if (items) fallback[initialLeisureItemsKey] = items;
  if (collections) fallback[initialLeisureCollectionsKey] = collections;
  if (Object.keys(fallback).length === 0) return children;
  return <SWRConfig value={{ fallback }}>{children}</SWRConfig>;
}
