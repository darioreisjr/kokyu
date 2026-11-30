/**
 * Inspects a Supabase JWT access token to determine whether the current
 * active session was originated by a password-recovery link.
 *
 * Supabase GoTrue sets `amr: [{ method: 'recovery', ... }]` in the JWT
 * only for sessions created through password-recovery code exchange.
 * Normal login sessions have `method: 'password'` or `method: 'oauth'`.
 */
export function isRecoverySessionToken(token: string | null | undefined): boolean {
  if (!token) return false;
  try {
    const parts = token.split('.');
    if (parts.length < 2 || !parts[1]) return false;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload =
      typeof Buffer !== 'undefined' ? Buffer.from(base64, 'base64').toString('utf8') : atob(base64);
    const payload = JSON.parse(jsonPayload);
    return (
      Array.isArray(payload?.amr) &&
      payload.amr.some((entry: { method?: string }) => entry?.method === 'recovery')
    );
  } catch {
    return false;
  }
}
