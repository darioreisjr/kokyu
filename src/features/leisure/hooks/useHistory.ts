'use client';

import { historyService } from '../services/historyService';
import { leisureItemService } from '../services/leisureItemService';
import type { LeisureItem } from '../types/leisureItem.types';
import type { LeisureLogEntry } from '../types/leisureLog.types';
import {
  combineLoadStatus,
  leisureKeys,
  reloadLeisureData,
  useLeisureSWR,
  type LoadStatus,
} from './leisureSwr';

export type { LoadStatus } from './leisureSwr';

export interface UseHistoryResult {
  status: LoadStatus;
  logEntries: LeisureLogEntry[];
  items: LeisureItem[];
  reload: () => void;
}

const NO_LOG_ENTRIES: LeisureLogEntry[] = [];
const NO_ITEMS: LeisureItem[] = [];

export function useHistory(): UseHistoryResult {
  const history = useLeisureSWR(leisureKeys.history, () => historyService.getHistory());
  const items = useLeisureSWR(leisureKeys.items, () => leisureItemService.getLeisureItems());
  return {
    status: combineLoadStatus(history, items),
    logEntries: history.data ?? NO_LOG_ENTRIES,
    items: items.data ?? NO_ITEMS,
    reload: reloadLeisureData,
  };
}
