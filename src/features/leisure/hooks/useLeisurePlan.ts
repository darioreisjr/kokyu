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

export interface UseLeisurePlanResult {
  status: LoadStatus;
  planEntries: LeisurePlanEntry[];
  items: LeisureItem[];
  reload: () => void;
}

const NO_PLAN_ENTRIES: LeisurePlanEntry[] = [];
const NO_ITEMS: LeisureItem[] = [];

/** Loads every plan entry across `weekDays` (Monday–Sunday, or whatever it covers) plus every item, so a week view can resolve each entry's item without a second round trip. */
export function useLeisurePlan(weekDays: Date[]): UseLeisurePlanResult {
  const startKey = weekDays[0] ? toDateKey(weekDays[0]) : '';
  const endKey = weekDays[weekDays.length - 1] ? toDateKey(weekDays[weekDays.length - 1]!) : '';
  // No range yet → nothing is fetched and the hook stays `loading`, as before.
  const hasRange = Boolean(startKey && endKey);

  const plan = useLeisureSWR(hasRange ? leisureKeys.plan(startKey, endKey) : null, () =>
    leisurePlanService.getLeisurePlan(startKey, endKey),
  );
  const items = useLeisureSWR(hasRange ? leisureKeys.items : null, () =>
    leisureItemService.getLeisureItems(),
  );

  return {
    status: combineLoadStatus(plan, items),
    planEntries: plan.data ?? NO_PLAN_ENTRIES,
    items: items.data ?? NO_ITEMS,
    reload: reloadLeisureData,
  };
}
