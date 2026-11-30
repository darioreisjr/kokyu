import { describe, expect, it, vi } from 'vitest';

import { passwordRecoveryService } from './passwordRecoveryService';

const resetPasswordForEmail = vi.fn();
const updateUser = vi.fn();
const signOut = vi.fn();

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      resetPasswordForEmail: (...args: unknown[]) => resetPasswordForEmail(...args),
      updateUser: (...args: unknown[]) => updateUser(...args),
      signOut: (...args: unknown[]) => signOut(...args),
    },
  }),
}));

describe('passwordRecoveryService (Supabase provider)', () => {
  it('requests recovery through the shared PKCE callback, landing on /reset-password', async () => {
    resetPasswordForEmail.mockResolvedValueOnce({ error: null });

    const result = await passwordRecoveryService.requestPasswordRecovery({
      email: 'usuario@example.com',
    });

    expect(resetPasswordForEmail).toHaveBeenCalledWith('usuario@example.com', {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      captchaToken: undefined,
    });
    expect(result).toEqual({ success: true });
  });

  it('resolves identically for an email that is not registered — Supabase never reveals that outcome', async () => {
    resetPasswordForEmail.mockResolvedValueOnce({ error: null });

    const result = await passwordRecoveryService.requestPasswordRecovery({
      email: 'ninguem-tem-essa-conta@example.com',
    });

    expect(result).toEqual({ success: true });
  });

  it('surfaces a generic error for a real failure (e.g. captcha rejected, rate limited)', async () => {
    resetPasswordForEmail.mockResolvedValueOnce({ error: { message: 'rate limited' } });

    const result = await passwordRecoveryService.requestPasswordRecovery({
      email: 'usuario@example.com',
    });

    expect(result).toEqual({
      success: false,
      error: 'Não foi possível solicitar a recuperação agora. Tente novamente.',
      reason: 'generic',
    });
  });

  it('updates the password using the active (recovery) session and revokes other sessions', async () => {
    updateUser.mockResolvedValueOnce({ error: null });
    signOut.mockResolvedValueOnce({ error: null });

    const result = await passwordRecoveryService.updatePassword('Abcdefgh123!');

    expect(updateUser).toHaveBeenCalledWith({ password: 'Abcdefgh123!' });
    expect(signOut).toHaveBeenCalledWith({ scope: 'others' });
    expect(result).toEqual({ success: true });
  });

  it('surfaces a specific error when the new password is the same as the current password', async () => {
    updateUser.mockResolvedValueOnce({
      error: {
        message: '422: New password should be different from the old password.',
        code: 'same_password',
      },
    });

    const result = await passwordRecoveryService.updatePassword('Novavida18#@');

    expect(result).toEqual({
      success: false,
      error: 'A nova senha deve ser diferente da senha atual.',
      reason: 'same_password',
    });
  });

  it('surfaces a generic error when the password update fails', async () => {
    updateUser.mockResolvedValueOnce({ error: { message: 'session expired' } });

    const result = await passwordRecoveryService.updatePassword('Abcdefgh123!');

    expect(result).toEqual({
      success: false,
      error: 'Não foi possível redefinir sua senha. Tente novamente.',
      reason: 'generic',
    });
  });
});
