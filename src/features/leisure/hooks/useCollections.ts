'use client';

import { collectionService } from '../services/collectionService';
import type { LeisureCollection } from '../types/collection.types';
import {
  combineLoadStatus,
  leisureKeys,
  reloadLeisureData,
  useLeisureSWR,
  type LoadStatus,
} from './leisureSwr';

export type { LoadStatus } from './leisureSwr';

export interface UseCollectionsResult {
  status: LoadStatus;
  collections: LeisureCollection[];
  reload: () => void;
}

const NO_COLLECTIONS: LeisureCollection[] = [];

export function useCollections(): UseCollectionsResult {
  const collections = useLeisureSWR(leisureKeys.collections, () =>
    collectionService.getCollections(),
  );
  return {
    status: combineLoadStatus(collections),
    collections: collections.data ?? NO_COLLECTIONS,
    reload: reloadLeisureData,
  };
}
