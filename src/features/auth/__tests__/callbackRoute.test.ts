import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET } from '@/app/auth/callback/route';
import { resolvePostAuthDestinationServer } from '@/features/auth/utils/resolvePostAuthDestination.server';
import { createClient } from '@/lib/supabase/server';

const exchangeCodeForSession = vi.fn();

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}));

vi.mock('@/features/auth/utils/resolvePostAuthDestination.server', () => ({
  resolvePostAuthDestinationServer: vi.fn(),
}));

describe('GET /auth/callback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(createClient).mockResolvedValue({
      auth: {
        exchangeCodeForSession,
      },
    } as never);
  });

  it('redirects to /login?error=auth_callback_failed when no code is present', async () => {
    const request = new NextRequest('http://localhost:3001/auth/callback');
    const response = await GET(request);

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'http://localhost:3001/login?error=auth_callback_failed',
    );
  });

  it('redirects to /login with error when exchanging the code fails', async () => {
    exchangeCodeForSession.mockResolvedValueOnce({ error: { message: 'invalid code' } });

    const request = new NextRequest('http://localhost:3001/auth/callback?code=bad-code');
    const response = await GET(request);

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'http://localhost:3001/login?error=auth_callback_failed',
    );
  });

  it('honors next=/reset-password directly without calling the profile resolver', async () => {
    exchangeCodeForSession.mockResolvedValueOnce({ error: null });

    const request = new NextRequest(
      'http://localhost:3001/auth/callback?code=valid-code&next=/reset-password',
    );
    const response = await GET(request);

    expect(resolvePostAuthDestinationServer).not.toHaveBeenCalled();
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('http://localhost:3001/reset-password');
  });

  it('passes a valid sanitized next path into the profile resolver', async () => {
    exchangeCodeForSession.mockResolvedValueOnce({ error: null });
    vi.mocked(resolvePostAuthDestinationServer).mockResolvedValueOnce('/app/habitos');

    const request = new NextRequest(
      'http://localhost:3001/auth/callback?code=valid-code&next=/app/habitos',
    );
    const response = await GET(request);

    expect(resolvePostAuthDestinationServer).toHaveBeenCalledWith('/app/habitos');
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('http://localhost:3001/app/habitos');
  });

  it('redirects an incomplete profile to onboarding even when next is provided', async () => {
    exchangeCodeForSession.mockResolvedValueOnce({ error: null });
    vi.mocked(resolvePostAuthDestinationServer).mockResolvedValueOnce('/perfil/completar');

    const request = new NextRequest(
      'http://localhost:3001/auth/callback?code=valid-code&next=/app/missoes',
    );
    const response = await GET(request);

    expect(resolvePostAuthDestinationServer).toHaveBeenCalledWith('/app/missoes');
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('http://localhost:3001/perfil/completar');
  });

  it('rejects protocol-relative open redirect attempts (//evil.com) and falls back to /app', async () => {
    exchangeCodeForSession.mockResolvedValueOnce({ error: null });
    vi.mocked(resolvePostAuthDestinationServer).mockResolvedValueOnce('/app');

    const request = new NextRequest(
      'http://localhost:3001/auth/callback?code=valid-code&next=//evil.com',
    );
    const response = await GET(request);

    expect(resolvePostAuthDestinationServer).toHaveBeenCalledWith('/app');
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('http://localhost:3001/app');
  });

  it('rejects backslash open redirect attempts (/\\evil.com) and falls back to /app', async () => {
    exchangeCodeForSession.mockResolvedValueOnce({ error: null });
    vi.mocked(resolvePostAuthDestinationServer).mockResolvedValueOnce('/app');

    const request = new NextRequest(
      'http://localhost:3001/auth/callback?code=valid-code&next=/\\evil.com',
    );
    const response = await GET(request);

    expect(resolvePostAuthDestinationServer).toHaveBeenCalledWith('/app');
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('http://localhost:3001/app');
  });
});
