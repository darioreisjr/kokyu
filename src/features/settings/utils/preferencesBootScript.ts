import { defaultPreferences } from '../constants/defaultPreferences';
import {
  PREFERENCES_SCHEMA_VERSION,
  PREFERENCES_STORAGE_KEY,
} from '../services/preferencesStorage';

/**
 * Source of the inline `<script>` the root layout puts in `<head>`. It
 * applies the CSS-driven preference attributes on `<html>` before the
 * first paint, so someone who picked e.g. "large" text no longer sees
 * the page at the default size until `PreferencesProvider` hydrates
 * and sets them itself (it still does, with the same values).
 *
 * Mirrors `preferencesStorage.load()`: same key, same schema version,
 * section values over the defaults, and any unreadable/mismatched data
 * falls back to the defaults. `data-kokyu-accent` together with
 * `data-kokyu-contrast` selects the accent/contrast colors from
 * `getPreferenceColorOverridesCss` (rendered next to this script).
 */
export function getPreferencesBootScript(): string {
  const config = {
    key: PREFERENCES_STORAGE_KEY,
    version: PREFERENCES_SCHEMA_VERSION,
    appearance: {
      textSize: defaultPreferences.appearance.textSize,
      contrast: defaultPreferences.appearance.contrast,
      accent: defaultPreferences.appearance.accent,
      density: defaultPreferences.appearance.density,
    },
    accessibility: {
      underlineLinks: defaultPreferences.accessibility.underlineLinks,
      enhancedFocus: defaultPreferences.accessibility.enhancedFocus,
    },
  };

  return `(function(c){try{var a=c.appearance,x=c.accessibility,s=null;try{var raw=window.localStorage.getItem(c.key);if(raw){var p=JSON.parse(raw);if(p&&typeof p==='object'&&p.version===c.version&&p.data&&typeof p.data==='object'){s=p.data;}}}catch(e){}var sa=(s&&s.appearance)||{},sx=(s&&s.accessibility)||{};var pick=function(v,d){return v===undefined?d:v;};var r=document.documentElement;r.setAttribute('data-kokyu-text-size',String(pick(sa.textSize,a.textSize)));r.setAttribute('data-kokyu-contrast',String(pick(sa.contrast,a.contrast)));r.setAttribute('data-kokyu-accent',String(pick(sa.accent,a.accent)));r.setAttribute('data-kokyu-density',String(pick(sa.density,a.density)));r.setAttribute('data-kokyu-underline-links',String(pick(sx.underlineLinks,x.underlineLinks)));r.setAttribute('data-kokyu-enhanced-focus',String(pick(sx.enhancedFocus,x.enhancedFocus)));}catch(e){}})(${JSON.stringify(config)});`;
}
