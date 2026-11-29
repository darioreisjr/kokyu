import { describe, expect, it } from 'vitest';

import type { AccentStyle, ContrastMode } from '../tokens/semantic';
import { createKokyuTheme } from './index';
import {
  getPreferenceColorOverrideRules,
  getPreferenceColorOverridesCss,
  themeStyleSheets,
} from './preferenceColorOverrides';

type Scheme = 'light' | 'dark';

/** Every CSS variable MUI emits, as the browser cascade resolves it for `scheme`. */
function resolvedVars(accent: AccentStyle, contrast: ContrastMode, scheme: Scheme) {
  const result: Record<string, string> = {};
  const sheets = themeStyleSheets(createKokyuTheme(accent, contrast));
  // Real cascade: `:root` matches <html> in either scheme, so a `:root, [data-dark]`
  // block also applies in light mode wherever `[data-light]` doesn't redeclare a variable.
  const applies = (selector: string) =>
    selector.includes(':root') ||
    selector.includes(scheme === 'light' ? '[data-light]' : '[data-dark]');
  for (const sheet of sheets) {
    for (const [selector, declarations] of Object.entries(sheet)) {
      if (!applies(selector)) continue;
      for (const [name, value] of Object.entries(declarations as Record<string, unknown>)) {
        if (name.startsWith('--')) result[name] = String(value);
      }
    }
  }
  return result;
}

const combos = (['hinokami', 'mizu', 'fuji', 'kaminari'] as const).flatMap((accent) =>
  (['normal', 'high'] as const).map((contrast) => ({ accent, contrast })),
);

describe('preference color overrides', () => {
  it.each(combos.flatMap((c) => (['dark', 'light'] as const).map((scheme) => ({ ...c, scheme }))))(
    'default theme + overrides = the $accent/$contrast theme ($scheme)',
    ({ accent, contrast, scheme }) => {
      const firstPaint = { ...resolvedVars('hinokami', 'normal', scheme) };
      for (const rule of getPreferenceColorOverrideRules()) {
        if (rule.accent !== accent || rule.contrast !== contrast) continue;
        if (rule.scheme !== null && rule.scheme !== scheme) continue;
        Object.assign(firstPaint, rule.vars);
      }

      expect(firstPaint).toEqual(resolvedVars(accent, contrast, scheme));
    },
  );

  it('emits nothing for the default accent/contrast and keys every rule on the html attributes', () => {
    const rules = getPreferenceColorOverrideRules();
    expect(rules.some((r) => r.accent === 'hinokami' && r.contrast === 'normal')).toBe(false);
    for (const rule of rules) {
      expect(rule.selector).toContain(
        `html[data-kokyu-accent="${rule.accent}"][data-kokyu-contrast="${rule.contrast}"]`,
      );
    }
    expect(getPreferenceColorOverridesCss()).toMatch(/^html\[data-kokyu-accent=/);
  });
});
