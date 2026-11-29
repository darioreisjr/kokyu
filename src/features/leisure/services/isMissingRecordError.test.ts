import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api/errors';

import { apiValidationError } from '../../../../test/apiErrors';
import { isMissingRecordError } from './isMissingRecordError';

describe('isMissingRecordError', () => {
  it('treats 404 as a missing record', () => {
    expect(isMissingRecordError(new ApiError(404, null, 'Not found'))).toBe(true);
  });

  it('treats the 400 for an id that is not a UUID as a missing record', () => {
    expect(isMissingRecordError(apiValidationError('id: Invalid GUID'))).toBe(true);
  });

  it('keeps every other failure an error', () => {
    expect(isMissingRecordError(new ApiError(500, null, 'Boom'))).toBe(false);
    expect(isMissingRecordError(new ApiError(400, null, 'Bad request'))).toBe(false);
    expect(isMissingRecordError(new Error('network'))).toBe(false);
  });
});
