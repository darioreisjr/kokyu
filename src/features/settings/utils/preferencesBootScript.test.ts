import { afterEach, describe, expect, it } from 'vitest';

import { defaultPreferences } from '../constants/defaultPreferences';
import { preferencesStorage } from '../services/preferencesStorage';
import { getPreferencesBootScript } from './preferencesBootScript';

const ATTRIBUTES = [
  'data-kokyu-text-size',
  'data-kokyu-contrast',
  'data-kokyu-accent',
  'data-kokyu-density',
  'data-kokyu-underline-links',
  'data-kokyu-enhanced-focus',
];

// Executes the exact inline script the root layout ships.
function runBootScript() {
  new Function(getPreferencesBootScript())();
}

function attributes() {
  const root = document.documentElement;
  return Object.fromEntries(ATTRIBUTES.map((name) => [name, root.getAttribute(name)]));
}

const defaultAttributes = {
  'data-kokyu-text-size': defaultPreferences.appearance.textSize,
  'data-kokyu-contrast': defaultPreferences.appearance.contrast,
  'data-kokyu-accent': defaultPreferences.appearance.accent,
  'data-kokyu-density': defaultPreferences.appearance.density,
  'data-kokyu-underline-links': String(defaultPreferences.accessibility.underlineLinks),
  'data-kokyu-enhanced-focus': String(defaultPreferences.accessibility.enhancedFocus),
};

describe('getPreferencesBootScript', () => {
  afterEach(() => {
    window.localStorage.clear();
    for (const name of ATTRIBUTES) document.documentElement.removeAttribute(name);
  });

  it('applies saved preferences to <html> before the app hydrates', () => {
    preferencesStorage.save({
      ...defaultPreferences,
      appearance: {
        ...defaultPreferences.appearance,
        textSize: 'large',
        density: 'compact',
        accent: 'fuji',
      },
      accessibility: { ...defaultPreferences.accessibility, underlineLinks: true },
    });

    runBootScript();

    expect(attributes()).toEqual({
      ...defaultAttributes,
      'data-kokyu-text-size': 'large',
      'data-kokyu-density': 'compact',
      'data-kokyu-accent': 'fuji',
      'data-kokyu-underline-links': 'true',
    });
  });

  it('falls back to the defaults when nothing is saved', () => {
    runBootScript();
    expect(attributes()).toEqual(defaultAttributes);
  });

  it('falls back to the defaults for corrupted data or another schema version, without throwing', () => {
    window.localStorage.setItem('kokyu:preferences', '{not json');
    expect(runBootScript).not.toThrow();
    expect(attributes()).toEqual(defaultAttributes);

    window.localStorage.setItem(
      'kokyu:preferences',
      JSON.stringify({ version: 999, data: { appearance: { textSize: 'large' } } }),
    );
    runBootScript();
    expect(attributes()).toEqual(defaultAttributes);
  });

  it('matches what PreferencesProvider would load from the same storage', () => {
    preferencesStorage.save({
      ...defaultPreferences,
      appearance: { ...defaultPreferences.appearance, textSize: 'small', contrast: 'high' },
      accessibility: { ...defaultPreferences.accessibility, enhancedFocus: true },
    });
    const loaded = preferencesStorage.load();

    runBootScript();

    expect(attributes()).toEqual({
      'data-kokyu-text-size': loaded.appearance.textSize,
      'data-kokyu-contrast': loaded.appearance.contrast,
      'data-kokyu-accent': loaded.appearance.accent,
      'data-kokyu-density': loaded.appearance.density,
      'data-kokyu-underline-links': String(loaded.accessibility.underlineLinks),
      'data-kokyu-enhanced-focus': String(loaded.accessibility.enhancedFocus),
    });
  });
});
