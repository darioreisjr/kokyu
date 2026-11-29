'use client';

import { leisurePlanService } from '../services/leisurePlanService';
import type { LeisurePlanEntry } from '../types/leisurePlan.types';
import {
  combineLoadStatus,
  leisureKeys,
  reloadLeisureData,
  useLeisureSWR,
  type LoadStatus,
} from './leisureSwr';

export interface UseArchivedPlanEntriesResult {
  status: LoadStatus;
  archivedEntries: LeisurePlanEntry[];
  reload: () => void;
}

const NO_ENTRIES: LeisurePlanEntry[] = [];

/** Every archived plan entry for the current user — flat, no date range, no recurrence expansion (see `leisurePlanService.getArchivedPlanEntries`). Fetched only while `active`. */
export function useArchivedPlanEntries(active: boolean): UseArchivedPlanEntriesResult {
  const archived = useLeisureSWR(active ? leisureKeys.archivedPlan : null, () =>
    leisurePlanService.getArchivedPlanEntries(),
  );
  return {
    status: combineLoadStatus(archived),
    archivedEntries: archived.data ?? NO_ENTRIES,
    reload: reloadLeisureData,
  };
}
