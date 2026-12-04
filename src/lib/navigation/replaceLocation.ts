/**
 * Full-document navigation that replaces the current history entry.
 *
 * Kept in its own module so tests can mock it (jsdom doesn't implement
 * navigation). Used whenever the signed-in user changes:
 *
 * - **Logout:** a client-side `router.push('/login')` keeps the App Router's
 *   in-memory cache of every `/app` page visited, and the browser's Back
 *   button would show those pages again after signing out
 *   (`router.refresh()` only clears the cache of the current route).
 * - **Login:** after a session expired, `/login` may have been reached by a
 *   client-side redirect, so the tab still holds the previous user's data
 *   (SWR cache, in-memory mock stores). Entering the app as a new document
 *   means the next user never sees it.
 *
 * A new document drops the router cache, SWR's and all React state.
 */
export function replaceLocation(path: string): void {
  window.location.replace(path);
}
