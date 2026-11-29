import { ApiError } from '@/lib/api/errors';

/**
 * Whether a failed read by id (`GET /leisure/<thing>/:id`) means "no such
 * record". Besides 404, the API answers 400 VALIDATION_ERROR ("id: Invalid
 * GUID") for an id that isn't a UUID at all, such as a mistyped or stale link.
 * A read has no body, so the id is the only thing it can reject: that record
 * can't exist either, and the page should say "não encontrado" instead of a
 * transient "tente novamente".
 */
export function isMissingRecordError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 404 || (error.status === 400 && error.code === 'VALIDATION_ERROR'))
  );
}
