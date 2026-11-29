'use client';

import { leisureItemService } from '../services/leisureItemService';
import { noteService } from '../services/noteService';
import type { LeisureItem } from '../types/leisureItem.types';
import type { Note } from '../types/note.types';
import {
  combineLoadStatus,
  leisureKeys,
  reloadLeisureData,
  useLeisureSWR,
  type LoadStatus,
} from './leisureSwr';

export type { LoadStatus } from './leisureSwr';

export interface UseNotesResult {
  status: LoadStatus;
  notes: Note[];
  items: LeisureItem[];
  reload: () => void;
}

const NO_NOTES: Note[] = [];
const NO_ITEMS: LeisureItem[] = [];

/** Notes alongside every item — a note related to a `LeisureItem` needs that item's title/type to render its reference without a second fetch. */
export function useNotes(): UseNotesResult {
  const notes = useLeisureSWR(leisureKeys.notes, () => noteService.getNotes());
  const items = useLeisureSWR(leisureKeys.items, () => leisureItemService.getLeisureItems());
  return {
    status: combineLoadStatus(notes, items),
    notes: notes.data ?? NO_NOTES,
    items: items.data ?? NO_ITEMS,
    reload: reloadLeisureData,
  };
}
