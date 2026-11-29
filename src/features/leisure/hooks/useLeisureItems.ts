'use client';

import { leisureItemService } from '../services/leisureItemService';
import type { LeisureItem } from '../types/leisureItem.types';
import {
  combineLoadStatus,
  leisureKeys,
  reloadLeisureData,
  useLeisureSWR,
  type LoadStatus,
} from './leisureSwr';

export type { LoadStatus } from './leisureSwr';

export interface UseLeisureItemsResult {
  status: LoadStatus;
  items: LeisureItem[];
  reload: () => void;
}

const NO_ITEMS: LeisureItem[] = [];

/** Every item, unfiltered — Para depois/Biblioteca/Lugares/Hobbies each filter this same list client-side by `type`/`status` rather than four separate loaders duplicating the same fetch. */
export function useLeisureItems(): UseLeisureItemsResult {
  const items = useLeisureSWR(leisureKeys.items, () => leisureItemService.getLeisureItems());
  return {
    status: combineLoadStatus(items),
    items: items.data ?? NO_ITEMS,
    reload: reloadLeisureData,
  };
}
