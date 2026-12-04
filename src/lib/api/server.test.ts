import { beforeEach, describe, expect, it, vi } from 'vitest';

const getSession = vi.fn();
const apiRequest = vi.fn();

vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { getSession } }),
}));
vi.mock('./request', () => ({ apiRequest: (...args: unknown[]) => apiRequest(...args) }));

const { apiFetchServer, getCurrentUserServer, getServerAccessToken } = await import('./server');

beforeEach(() => {
  getSession.mockReset();
  apiRequest.mockReset();
});

describe('getServerAccessToken', () => {
  it('returns the session access token', async () => {
    getSession.mockResolvedValue({ data: { session: { access_token: 'token-1' } } });
    await expect(getServerAccessToken()).resolves.toBe('token-1');
  });

  it('returns null without a session', async () => {
    getSession.mockResolvedValue({ data: { session: null } });
    await expect(getServerAccessToken()).resolves.toBeNull();
  });
});

describe('apiFetchServer', () => {
  it('sends the session token and the caller options', async () => {
    getSession.mockResolvedValue({ data: { session: { access_token: 'token-2' } } });
    apiRequest.mockResolvedValue(['ok']);
    const signal = new AbortController().signal;

    await expect(apiFetchServer('/leisure/items', { signal })).resolves.toEqual(['ok']);
    expect(apiRequest).toHaveBeenCalledWith('/leisure/items', { signal, accessToken: 'token-2' });
  });
});

describe('getCurrentUserServer', () => {
  it('is unauthenticated without a session, without calling the backend', async () => {
    getSession.mockResolvedValue({ data: { session: null } });
    await expect(getCurrentUserServer()).resolves.toEqual({ status: 'unauthenticated' });
    expect(apiRequest).not.toHaveBeenCalled();
  });

  it('calls /me with the session token', async () => {
    getSession.mockResolvedValue({ data: { session: { access_token: 'token-3' } } });
    apiRequest.mockResolvedValue({ id: 'u1' });
    await expect(getCurrentUserServer()).resolves.toEqual({
      status: 'authenticated',
      currentUser: { id: 'u1' },
    });
    expect(apiRequest).toHaveBeenCalledWith('/me', { accessToken: 'token-3' });
  });
});
