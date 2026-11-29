'use client';

import { noteService } from '../services/noteService';
import type { Note } from '../types/note.types';
import { combineLoadStatus, leisureKeys, useLeisureSWR, type LoadStatus } from './leisureSwr';

export type { LoadStatus } from './leisureSwr';

export interface UseNoteResult {
  status: LoadStatus;
  note: Note | null;
}

/** A single note by id — the edit page's own fetch, independent of the Notas list. */
export function useNote(id: string): UseNoteResult {
  const note = useLeisureSWR(leisureKeys.note(id), () => noteService.getNote(id));
  const status = combineLoadStatus(note);
  // A missing note is reported as an error, as before.
  return {
    status: status === 'ready' && note.data === null ? 'error' : status,
    note: note.data ?? null,
  };
}
