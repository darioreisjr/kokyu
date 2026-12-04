import { beforeEach, describe, expect, it, vi } from 'vitest';

const apiFetchServer = vi.fn();

vi.mock('@/lib/api/server', () => ({
  apiFetchServer: (...args: unknown[]) => apiFetchServer(...args),
}));

const { getInitialLeisureItems } = await import('./getInitialLeisureItems.server');

beforeEach(() => {
  apiFetchServer.mockReset();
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
});
