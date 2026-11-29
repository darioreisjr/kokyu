'use client';

import { createContext, useContext, type ReactNode } from 'react';

import { bottomNavigationItems, navigationItems } from '../../config/navigationItems';
import { findNavigationItemForPath } from '../../utils/findNavigationItemForPath';

const NavigationFlagsContext = createContext<Record<string, boolean> | null>(null);

/**
 * Hands the server-resolved navigation flags (`AuthenticatedShell`'s
 * `navigationFlags`) to the pages under `/app`, so a page can hide or disable
 * what points at a locked section instead of linking to a module that only
 * bounces back to `/app`.
 */
export function NavigationFlagsProvider({
  flags,
  children,
}: {
  flags: Record<string, boolean>;
  children: ReactNode;
}) {
  return <NavigationFlagsContext value={flags}>{children}</NavigationFlagsContext>;
}

const ALL_ITEMS = [...navigationItems, ...bottomNavigationItems];

/**
 * `isPathUnlocked(href)`: whether `href` belongs to a section the user can
 * open. A path that matches no section is always open. Outside the
 * authenticated shell (stories, isolated tests) there are no flags, so
 * everything counts as open, the behavior those already expect.
 */
export function useIsPathUnlocked(): (href: string) => boolean {
  const flags = useContext(NavigationFlagsContext);
  return (href: string) => {
    if (!flags) return true;
    const item = findNavigationItemForPath(href, ALL_ITEMS);
    return !item || flags[item.id] === true;
  };
}
