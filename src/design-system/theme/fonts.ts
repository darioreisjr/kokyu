/**
 * The three Kokyu typefaces, self-hosted: the `@font-face` rules and the
 * `--font-kokyu-*` variables live in `./fonts.css` (imported once by the
 * root layout), the files in `public/fonts`. Same shape `next/font` used
 * to give these exports, so nothing that reads them changes.
 */
interface KokyuFont {
  /** CSS custom property `fontVariables` defines on <html>. */
  variable: `--font-kokyu-${string}`;
  style: { fontFamily: string };
}

/** Body copy, form fields and UI chrome. */
export const kokyuSans: KokyuFont = {
  variable: '--font-kokyu-sans',
  style: { fontFamily: "'Inter', 'Inter Fallback'" },
};

/** Page titles and the Kokyu wordmark — geometric, set at 500, never heavy. */
export const kokyuDisplay: KokyuFont = {
  variable: '--font-kokyu-display',
  style: { fontFamily: "'Manrope', 'Manrope Fallback'" },
};

/** Times, durations, counts and timers — always tabular. */
export const kokyuMono: KokyuFont = {
  variable: '--font-kokyu-mono',
  style: { fontFamily: "'IBM Plex Mono', 'IBM Plex Mono Fallback'" },
};

/** Class for <html> that defines all three `--font-kokyu-*` variables (see `fonts.css`). */
export const fontVariables = 'kokyu-fonts';

/**
 * Latin subsets, preloaded by the root layout — the same four files
 * `next/font` used to preload (the other subsets load on demand via
 * `unicode-range`).
 */
export const preloadedFontFiles = [
  '/fonts/inter-83afe278b6a6bb3c.woff2',
  '/fonts/manrope-a343f882a40d2cc9.woff2',
  '/fonts/ibm-plex-mono-99e609270109b47d.woff2',
  '/fonts/ibm-plex-mono-effe91970fc4db64.woff2',
] as const;
