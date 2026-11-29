import type { CssVarsTheme, Theme } from '@mui/material/styles';

import type { AccentStyle, ContrastMode } from '../tokens/semantic';

import { createKokyuTheme } from './index';

/**
 * Lets the saved accent/contrast show on the very first paint.
 *
 * The server renders with the default theme (it can't know a visitor's
 * preferences), and `ThemeRegistry` only switches the MUI CSS variables
 * to the saved accent/contrast after hydration — so anyone who picked
 * e.g. Fuji saw Hinokami first. These rules carry, for every non-default
 * accent × contrast × color scheme, exactly the CSS variables that
 * differ from the default theme. They're keyed on the
 * `data-kokyu-accent`/`data-kokyu-contrast` attributes the boot script
 * (`getPreferencesBootScript`) sets on <html> before the body paints, and
 * are more specific than MUI's own `[data-light]`/`[data-dark]` rules,
 * so they win until — and keep agreeing with — the hydrated theme
 * (`PreferencesProvider` keeps the attributes in sync afterwards).
 */

const ACCENTS = Object.keys({
  hinokami: true,
  mizu: true,
  fuji: true,
  kaminari: true,
} satisfies Record<AccentStyle, true>) as AccentStyle[];

const CONTRASTS = Object.keys({ normal: true, high: true } satisfies Record<
  ContrastMode,
  true
>) as ContrastMode[];

const DEFAULT_ACCENT: AccentStyle = 'hinokami';
const DEFAULT_CONTRAST: ContrastMode = 'normal';

type Scheme = 'light' | 'dark';

export interface PreferenceColorOverrideRule {
  accent: AccentStyle;
  contrast: ContrastMode;
  /** `null` = variables shared by both color schemes. */
  scheme: Scheme | null;
  selector: string;
  vars: Record<string, string>;
}

type VarsBySelector = Record<string, Record<string, string>>;

/**
 * The CSS-variable sheets MUI generates for a theme. Only themes created
 * with `cssVariables` have them (`createKokyuTheme` does); `Theme` doesn't
 * declare the method because the project doesn't augment
 * `CssThemeVariables`, hence the narrow cast plus a runtime check.
 */
export function themeStyleSheets(theme: Theme): Array<Record<string, unknown>> {
  const { generateStyleSheets } = theme as Theme &
    Partial<Pick<CssVarsTheme, 'generateStyleSheets'>>;
  if (!generateStyleSheets) {
    throw new Error('createKokyuTheme must keep `cssVariables` enabled for the color overrides.');
  }
  return generateStyleSheets();
}

function cssVarsBySelector(accent: AccentStyle, contrast: ContrastMode): VarsBySelector {
  const result: VarsBySelector = {};
  for (const sheet of themeStyleSheets(createKokyuTheme(accent, contrast))) {
    for (const [selector, declarations] of Object.entries(sheet)) {
      const target = (result[selector] ??= {});
      for (const [name, value] of Object.entries(declarations as Record<string, unknown>)) {
        if (name.startsWith('--')) target[name] = String(value);
      }
    }
  }
  return result;
}

/**
 * Which scheme a selector from MUI's generated sheets applies to, as the
 * browser cascade sees it: anything containing `:root` matches <html> in
 * both schemes (that's how the default dark block, `:root, [data-dark]`,
 * also supplies light mode with every variable `[data-light]` doesn't
 * redeclare), so it's "shared"; the light rule sits on top of it.
 */
function schemeOf(selector: string): Scheme | null {
  if (selector.includes(':root')) return null;
  if (selector.includes('[data-light]')) return 'light';
  if (selector.includes('[data-dark]')) return 'dark';
  return null;
}

function selectorFor(accent: AccentStyle, contrast: ContrastMode, scheme: Scheme | null): string {
  const base = `html[data-kokyu-accent="${accent}"][data-kokyu-contrast="${contrast}"]`;
  // One attribute more than `base`, so it wins over the shared rule.
  if (scheme === 'light') return `${base}[data-light]`;
  // Dark is the default scheme (no attribute until the color-scheme
  // script runs), so it's "anything that isn't light".
  if (scheme === 'dark') return `${base}:not([data-light])`;
  return base;
}

export function getPreferenceColorOverrideRules(): PreferenceColorOverrideRule[] {
  const defaults = cssVarsBySelector(DEFAULT_ACCENT, DEFAULT_CONTRAST);
  const rules: PreferenceColorOverrideRule[] = [];

  for (const accent of ACCENTS) {
    for (const contrast of CONTRASTS) {
      if (accent === DEFAULT_ACCENT && contrast === DEFAULT_CONTRAST) continue;

      const merged: Record<'light' | 'dark' | 'shared', Record<string, string>> = {
        light: {},
        dark: {},
        shared: {},
      };
      for (const [selector, vars] of Object.entries(cssVarsBySelector(accent, contrast))) {
        const changed = Object.entries(vars).filter(
          ([name, value]) => defaults[selector]?.[name] !== value,
        );
        const bucket = merged[schemeOf(selector) ?? 'shared'];
        for (const [name, value] of changed) bucket[name] = value;
      }

      for (const scheme of [null, 'dark', 'light'] as const) {
        const vars = merged[scheme ?? 'shared'];
        if (Object.keys(vars).length === 0) continue;
        rules.push({
          accent,
          contrast,
          scheme,
          selector: selectorFor(accent, contrast, scheme),
          vars,
        });
      }
    }
  }
  return rules;
}

export function getPreferenceColorOverridesCss(): string {
  return getPreferenceColorOverrideRules()
    .map(
      ({ selector, vars }) =>
        `${selector}{${Object.entries(vars)
          .map(([name, value]) => `${name}:${value}`)
          .join(';')}}`,
    )
    .join('');
}
