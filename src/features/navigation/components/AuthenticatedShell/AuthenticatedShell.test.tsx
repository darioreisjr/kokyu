import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { render, screen, waitFor } from '../../../../../test/test-utils';
import { authService } from '../../../auth';
import { bottomNavigationItems, navigationItems } from '../../config/navigationItems';
import { AuthenticatedShell } from './AuthenticatedShell';

/** Everything unlocked — these tests exercise menu rendering/logout, not the lock feature itself. */
const allUnlockedFlags = Object.fromEntries(
  [...navigationItems, ...bottomNavigationItems].map((item) => [item.id, true]),
);

const { mockPush, mockReplaceLocation } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  mockReplaceLocation: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/app',
  useRouter: () => ({ push: mockPush }),
}));

vi.mock('@/lib/navigation/replaceLocation', () => ({ replaceLocation: mockReplaceLocation }));

vi.mock('../../../auth', () => ({
  authService: {
    signOut: vi.fn(async () => undefined),
  },
}));

const mockedSignOut = vi.mocked(authService.signOut);

describe('AuthenticatedShell', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockReplaceLocation.mockClear();
    mockedSignOut.mockClear();
  });

  it('renders the menu and the page content together', () => {
    render(
      <AuthenticatedShell navigationFlags={allUnlockedFlags}>
        <div>Conteúdo da página</div>
      </AuthenticatedShell>,
    );

    expect(screen.getByRole('link', { name: 'Respiração' })).toBeInTheDocument();
    expect(screen.getByText('Conteúdo da página')).toBeInTheDocument();
  });

  it('signs out through authService and loads /login as a new document when "Sair" is used', async () => {
    const user = userEvent.setup();
    render(
      <AuthenticatedShell navigationFlags={allUnlockedFlags}>
        <div>Conteúdo</div>
      </AuthenticatedShell>,
    );

    await user.click(screen.getByRole('button', { name: 'Sair' }));

    await waitFor(() => expect(mockedSignOut).toHaveBeenCalledTimes(1));
    // A full navigation, not router.push: Back must not reopen cached /app pages.
    await waitFor(() => expect(mockReplaceLocation).toHaveBeenCalledWith('/login'));
    expect(mockPush).not.toHaveBeenCalled();
  });
});
