import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getNavigationFlagsServer, redirect } = vi.hoisted(() => ({
  getNavigationFlagsServer: vi.fn<() => Promise<Record<string, boolean>>>(),
  redirect: vi.fn((path: string) => {
    // Like Next's redirect(): throws, so nothing after it runs.
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
}));

vi.mock('@/lib/api/server', () => ({ getNavigationFlagsServer }));
vi.mock('next/navigation', () => ({ redirect }));

import { requireUnlockedSection } from './requireUnlockedSection.server';

describe('requireUnlockedSection', () => {
  beforeEach(() => {
    getNavigationFlagsServer.mockReset();
    redirect.mockClear();
  });

  it('redirects a locked section to /app', async () => {
    getNavigationFlagsServer.mockResolvedValue({ missoes: false });
    await expect(requireUnlockedSection('/app/missoes')).rejects.toThrow('NEXT_REDIRECT:/app');
    expect(redirect).toHaveBeenCalledWith('/app');
  });

  it('treats a section missing from the flags as locked', async () => {
    getNavigationFlagsServer.mockResolvedValue({});
    await expect(requireUnlockedSection('/app/metas')).rejects.toThrow('NEXT_REDIRECT:/app');
  });

  it('lets an unlocked section render', async () => {
    getNavigationFlagsServer.mockResolvedValue({ 'tempo-livre': true });
    await expect(requireUnlockedSection('/app/tempo-livre')).resolves.toBeUndefined();
    expect(redirect).not.toHaveBeenCalled();
  });

  it('gates bottom navigation items too', async () => {
    getNavigationFlagsServer.mockResolvedValue({ configuracoes: false });
    await expect(requireUnlockedSection('/app/configuracoes')).rejects.toThrow(
      'NEXT_REDIRECT:/app',
    );
  });

  it('does nothing for a path that belongs to no section', async () => {
    await expect(requireUnlockedSection('/perfil/completar')).resolves.toBeUndefined();
    expect(getNavigationFlagsServer).not.toHaveBeenCalled();
  });
});
