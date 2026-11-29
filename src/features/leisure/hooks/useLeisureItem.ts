'use client';

import { leisureItemService } from '../services/leisureItemService';
import type { LeisureItem } from '../types/leisureItem.types';
import { combineLoadStatus, leisureKeys, useLeisureSWR } from './leisureSwr';

export type LeisureItemLoadStatus = 'loading' | 'ready' | 'not-found' | 'error';

export interface UseLeisureItemResult {
  status: LeisureItemLoadStatus;
  item: LeisureItem | null;
}

/** A single item by id — the edit page's own fetch. */
export function useLeisureItem(id: string): UseLeisureItemResult {
  const item = useLeisureSWR(leisureKeys.item(id), () => leisureItemService.getLeisureItem(id));
  const status = combineLoadStatus(item);
  return {
    status: status === 'ready' && item.data === null ? 'not-found' : status,
    item: item.data ?? null,
  };
}
