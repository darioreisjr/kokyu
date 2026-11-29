import * as z from '@/lib/validation/zod';

/**
 * The one place the "what counts as a valid e-mail" rule lives —
 * `loginSchema` and `forgotPasswordSchema` both import this instead of
 * repeating the regex/rule. Trimmed and lowercased before validation,
 * so incidental whitespace or casing never turns a valid address into
 * a rejected one.
 */
export const emailSchema = z
  .string()
  .check(z.trim())
  .check(z.toLowerCase())
  .check(z.minLength(1, 'Informe seu e-mail'))
  .check(z.email('Informe um e-mail válido'));
