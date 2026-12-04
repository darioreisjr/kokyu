import { beforeEach, describe, expect, it, vi } from 'vitest';

const apiFetchServer = vi.fn();
const getServerAccessToken = vi.fn();

vi.mock('@/lib/api/server', () => ({
  apiFetchServer: (...args: unknown[]) => apiFetchServer(...args),
  getServerAccessToken: () => getServerAccessToken(),
}));

const { getInitialLeisureCollections, getInitialLeisureItems } =
  await import('./initialLeisureData.server');

beforeEach(() => {
  apiFetchServer.mockReset();
  getServerAccessToken.mockReset();
  getServerAccessToken.mockResolvedValue('token');
});

describe.each([
  { name: 'getInitialLeisureItems', load: getInitialLeisureItems, path: '/leisure/items' },
  {
    name: 'getInitialLeisureCollections',
    load: getInitialLeisureCollections,
    path: '/leisure/collections',
  },
])('$name', ({ load, path }) => {
  it(`fetches ${path} with a timeout signal`, async () => {
    apiFetchServer.mockResolvedValue([{ id: 'i1' }]);

    await expect(load()).resolves.toEqual([{ id: 'i1' }]);
    expect(apiFetchServer).toHaveBeenCalledWith(path, { signal: expect.any(AbortSignal) });
  });

  it('returns null when the backend fails or times out', async () => {
    apiFetchServer.mockRejectedValue(new DOMException('timed out', 'TimeoutError'));
    await expect(load()).resolves.toBeNull();
  });

  it('returns null without a session, without calling the backend', async () => {
    getServerAccessToken.mockResolvedValue(null);
    await expect(load()).resolves.toBeNull();
    expect(apiFetchServer).not.toHaveBeenCalled();
  });
});
