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

export type { LoadStatus } from './leisureSwr';

export interface UsePlanEntryResult {
  status: LoadStatus;
  entry: LeisurePlanEntry | null;
  reload: () => void;
}

/** A single plan entry by id — the edit page's own fetch, independent of whatever range the planner list happened to have loaded. */
export function usePlanEntry(id: string): UsePlanEntryResult {
  const entry = useLeisureSWR(leisureKeys.planEntry(id), () => leisurePlanService.getPlanEntry(id));
  return { status: combineLoadStatus(entry), entry: entry.data ?? null, reload: reloadLeisureData };
}
