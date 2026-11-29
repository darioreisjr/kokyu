import { describe, expect, it } from 'vitest';

import { quickCaptureSuccessMessage } from './quickCaptureMessage';

describe('quickCaptureSuccessMessage', () => {
  it('keeps "para depois" for an item without a type', () => {
    expect(quickCaptureSuccessMessage('unsorted')).toBe('Adicionado para depois.');
  });

  it('names the Biblioteca for library types', () => {
    expect(quickCaptureSuccessMessage('movie')).toBe('Adicionado à Biblioteca.');
    expect(quickCaptureSuccessMessage('website')).toBe('Adicionado à Biblioteca.');
  });

  it('names Lugares & Passeios for places and events', () => {
    expect(quickCaptureSuccessMessage('place')).toBe('Adicionado a Lugares & Passeios.');
    expect(quickCaptureSuccessMessage('event')).toBe('Adicionado a Lugares & Passeios.');
  });

  it('names Hobbies for hobbies', () => {
    expect(quickCaptureSuccessMessage('hobby')).toBe('Adicionado a Hobbies.');
  });
});
