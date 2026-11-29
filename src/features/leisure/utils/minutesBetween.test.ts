import { describe, expect, it } from 'vitest';

import { minutesBetween } from './minutesBetween';

describe('minutesBetween', () => {
  it('returns the minutes from start to end', () => {
    expect(minutesBetween('19:00', '20:30')).toBe(90);
  });

  it('returns null when a time is missing, or end is not after start', () => {
    expect(minutesBetween('19:00', '')).toBeNull();
    expect(minutesBetween(undefined, '20:00')).toBeNull();
    expect(minutesBetween('20:00', '19:00')).toBeNull();
    expect(minutesBetween('20:00', '20:00')).toBeNull();
  });
});
