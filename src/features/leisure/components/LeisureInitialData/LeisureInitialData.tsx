'use client';

import type { ReactNode } from 'react';
import { SWRConfig, unstable_serialize } from 'swr';

import { INITIAL_LEISURE_DATA_VERSION, leisureKeys } from '../../constants/leisureSwrKeys';
import type { LeisureItem } from '../../types/leisureItem.types';

export interface LeisureInitialDataProps {
  /** The item list fetched on the server, or `null` when it couldn't be. */
  items: LeisureItem[] | null;
  children: ReactNode;
}

/** The SWR key `useLeisureSWR(leisureKeys.items)` reads on a fresh page load. */
export const initialLeisureItemsKey = unstable_serialize([
  ...leisureKeys.items,
  INITIAL_LEISURE_DATA_VERSION,
]);

/**
 * Hands the server-fetched item list to SWR as `fallback`, so Para depois,
 * Biblioteca, Lugares and Hobbies paint their content instead of a skeleton
 * (SWR still revalidates it in the background after hydration). The key
 * carries the initial data version: after any write the hooks move to a new
 * version and this data is never shown again.
 */
export function LeisureInitialData({ items, children }: LeisureInitialDataProps) {
  if (!items) return children;
  return (
    <SWRConfig value={{ fallback: { [initialLeisureItemsKey]: items } }}>{children}</SWRConfig>
  );
}
