import { redirect } from 'next/navigation';

import { getNavigationFlagsServer } from '@/lib/api/server';

import { bottomNavigationItems, navigationItems } from '../config/navigationItems';
import { findNavigationItemForPath } from './findNavigationItemForPath';

/**
 * Feature-flag gate for a section's own segment (`app/app/<section>/layout.tsx`).
 *
 * `app/app/layout.tsx` already gates every `/app/**` path, but only when that
 * layout renders: on a full load or a refresh. It is shared by every section,
 * so a client-side navigation from `/app` to `/app/missoes` (the home
 * shortcuts, `router.push`, `<Link>`) never re-renders it (partial rendering)
 * and the locked section opened anyway. The section's own layout is new on
 * that navigation, so it does render on the server, and the same check here
 * sends the visitor back to `/app` in both cases.
 *
 * Split into a `.server.ts` file (like `resolvePostAuthDestination.server`)
 * because `@/lib/api/server` pulls in `next/headers`: import it directly, never
 * through `@/features/navigation`, which Client Components use.
 */
export async function requireUnlockedSection(sectionPath: string): Promise<void> {
  const item = findNavigationItemForPath(sectionPath, [
    ...navigationItems,
    ...bottomNavigationItems,
  ]);
  if (!item) return;

  const flags = await getNavigationFlagsServer();
  if (flags[item.id] !== true) {
    redirect('/app');
  }
}
