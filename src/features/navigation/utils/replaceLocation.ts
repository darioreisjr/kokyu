/**
 * Full-document navigation that replaces the current history entry.
 *
 * Kept in its own module so tests can mock it (jsdom doesn't implement
 * navigation). Used by logout: a client-side `router.push('/login')` keeps
 * the App Router's in-memory cache of every `/app` page visited, and the
 * browser's Back button would show those pages again after signing out
 * (`router.refresh()` only clears the cache of the current route). Loading
 * `/login` as a new document drops that cache, SWR's and all React state.
 */
export function replaceLocation(path: string): void {
  window.location.replace(path);
}
