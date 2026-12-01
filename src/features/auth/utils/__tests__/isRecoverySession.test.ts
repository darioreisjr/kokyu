import { describe, expect, it } from 'vitest';

import { isRecoverySessionToken } from '../isRecoverySession';

function createMockJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = 'mock-signature';
  return `${header}.${body}.${signature}`;
}

describe('isRecoverySessionToken', () => {
  it('returns false for null, undefined or empty strings', () => {
    expect(isRecoverySessionToken(null)).toBe(false);
    expect(isRecoverySessionToken(undefined)).toBe(false);
    expect(isRecoverySessionToken('')).toBe(false);
  });

  it('returns false for malformed tokens', () => {
    expect(isRecoverySessionToken('not-a-token')).toBe(false);
    expect(isRecoverySessionToken('a.b')).toBe(false);
    expect(isRecoverySessionToken('header.invalid-base64.sig')).toBe(false);
  });

  it('returns false when amr contains password or oauth, but not recovery', () => {
    const passwordToken = createMockJwt({
      sub: 'user-1',
      amr: [{ method: 'password', timestamp: 1234567890 }],
    });
    expect(isRecoverySessionToken(passwordToken)).toBe(false);

    const oauthToken = createMockJwt({
      sub: 'user-1',
      amr: [{ method: 'oauth', provider: 'google', timestamp: 1234567890 }],
    });
    expect(isRecoverySessionToken(oauthToken)).toBe(false);
  });

  it('returns false when amr is missing or not an array', () => {
    const tokenNoAmr = createMockJwt({ sub: 'user-1' });
    expect(isRecoverySessionToken(tokenNoAmr)).toBe(false);

    const tokenInvalidAmr = createMockJwt({ sub: 'user-1', amr: 'recovery' });
    expect(isRecoverySessionToken(tokenInvalidAmr)).toBe(false);
  });

  it('returns true when amr contains recovery method', () => {
    const recoveryToken = createMockJwt({
      sub: 'user-1',
      amr: [{ method: 'recovery', timestamp: 1234567890 }],
    });
    expect(isRecoverySessionToken(recoveryToken)).toBe(true);

    const multiAmrToken = createMockJwt({
      sub: 'user-1',
      amr: [
        { method: 'password', timestamp: 1234567800 },
        { method: 'recovery', timestamp: 1234567890 },
      ],
    });
    expect(isRecoverySessionToken(multiAmrToken)).toBe(true);
  });
});
