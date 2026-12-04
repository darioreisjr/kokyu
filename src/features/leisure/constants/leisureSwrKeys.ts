/**
 * Base cache keys for every Tempo Livre read. The item list in particular
 * is shared by Para depois, Biblioteca, Lugares, Hobbies, Hoje,
 * Planejamento, Notas and Histórico: one cache entry means switching
 * between those tabs renders the list straight away (and revalidates in
 * the background) instead of showing a skeleton and fetching it again.
 *
 * Kept free of client-only imports: the server-side initial data
 * (`LeisureInitialData`) builds its SWR `fallback` key from the same values.
 */
export const leisureKeys = {
  items: ['leisure/items'],
  item: (id: string) => ['leisure/item', id],
  plan: (startKey: string, endKey: string) => ['leisure/plan', startKey, endKey],
  planForDate: (dateKey: string) => ['leisure/plan/date', dateKey],
  planEntry: (id: string) => ['leisure/plan/entry', id],
  archivedPlan: ['leisure/plan/archived'],
  history: ['leisure/history'],
  notes: ['leisure/notes'],
  note: (id: string) => ['leisure/note', id],
  collections: ['leisure/collections'],
} satisfies Record<string, string[] | ((...args: string[]) => string[])>;

/**
 * The data version every page load starts at (`services/leisureCache.ts`).
 * Data fetched on the server belongs to this version: after any write the
 * version moves on and that data is never shown again.
 */
export const INITIAL_LEISURE_DATA_VERSION = 0;
