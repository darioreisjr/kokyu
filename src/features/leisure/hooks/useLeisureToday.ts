'use client';

import { leisureItemService } from '../services/leisureItemService';
import { leisurePlanService } from '../services/leisurePlanService';
import type { LeisureItem } from '../types/leisureItem.types';
import type { LeisurePlanEntry } from '../types/leisurePlan.types';
import { toDateKey } from '../utils/dateHelpers';
import {
  combineLoadStatus,
  leisureKeys,
  reloadLeisureData,
  useLeisureSWR,
  type LoadStatus,
} from './leisureSwr';

export type { LoadStatus } from './leisureSwr';

export interface UseLeisureTodayResult {
  status: LoadStatus;
  planEntries: LeisurePlanEntry[];
  inProgressItems: LeisureItem[];
  laterItems: LeisureItem[];
  allItems: LeisureItem[];
  reload: () => void;
}

const NO_PLAN_ENTRIES: LeisurePlanEntry[] = [];
const NO_ITEMS: LeisureItem[] = [];

/** Everything "Hoje" needs — today's plan, what's in progress, and a small "Para depois" preview — loaded together so the page never assembles it from three separate hooks. */
export function useLeisureToday(date: Date): UseLeisureTodayResult {
  const dateKey = toDateKey(date);
  const plan = useLeisureSWR(leisureKeys.planForDate(dateKey), () =>
    leisurePlanService.getPlanEntriesForDate(dateKey),
  );
  const items = useLeisureSWR(leisureKeys.items, () => leisureItemService.getLeisureItems());

  const allItems = items.data ?? NO_ITEMS;
  const inProgressItems = allItems.filter((item) => item.status === 'inProgress');
  const laterItems = allItems.filter((item) => item.type === 'unsorted');

  return {
    status: combineLoadStatus(plan, items),
    planEntries: plan.data ?? NO_PLAN_ENTRIES,
    inProgressItems,
    laterItems,
    allItems,
    reload: reloadLeisureData,
  };
}
