'use client';

import { useState } from 'react';

import { authService } from '@/features/auth';
import { useCurrentUser } from '@/features/current-user';

import { replaceLocation } from '@/lib/navigation/replaceLocation';

/**
 * Shared by `Sidebar` and `NavigationDrawer`'s "Sair" item — calls
 * through the `authService` contract, clears the in-memory
 * `CurrentUserContext` so a stale identity can never linger into the
 * next session (e.g. someone else signing in on the same device), then
 * always lands on `/login`.
 *
 * `/login` is loaded as a new document (`replaceLocation`), not with
 * `router.push`: the App Router keeps every visited `/app` page in its
 * client cache, and after signing out the browser's Back button would show
 * them again, with the previous user's data.
 */
export function useLogout() {
  const { clearCurrentUser } = useCurrentUser();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logout = () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    authService.signOut().finally(() => {
      clearCurrentUser();
      replaceLocation('/login');
    });
  };

  return { logout, isLoggingOut };
}
