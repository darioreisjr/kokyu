import { beforeEach, describe, expect, it, vi } from 'vitest';

const apiFetchServer = vi.fn();
const getServerAccessToken = vi.fn();

vi.mock('@/lib/api/server', () => ({
  apiFetchServer: (...args: unknown[]) => apiFetchServer(...args),
  getServerAccessToken: () => getServerAccessToken(),
}));

const { getInitialLeisureItems } = await import('./getInitialLeisureItems.server');

beforeEach(() => {
  apiFetchServer.mockReset();
  getServerAccessToken.mockReset();
  getServerAccessToken.mockResolvedValue('token');
});

describe('getInitialLeisureItems', () => {
  it('fetches /leisure/items with a timeout signal', async () => {
    apiFetchServer.mockResolvedValue([{ id: 'i1' }]);

    await expect(getInitialLeisureItems()).resolves.toEqual([{ id: 'i1' }]);
    expect(apiFetchServer).toHaveBeenCalledWith('/leisure/items', {
      signal: expect.any(AbortSignal),
    });
  });

  it('returns null when the backend fails or times out', async () => {
    apiFetchServer.mockRejectedValue(new DOMException('timed out', 'TimeoutError'));
    await expect(getInitialLeisureItems()).resolves.toBeNull();
  });

  it('returns null without a session, without calling the backend', async () => {
    getServerAccessToken.mockResolvedValue(null);
    await expect(getInitialLeisureItems()).resolves.toBeNull();
    expect(apiFetchServer).not.toHaveBeenCalled();
  });
});
