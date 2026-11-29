import type { Metadata, Viewport } from 'next';
import { preload } from 'react-dom';

import { fontVariables, preloadedFontFiles } from '@/design-system/theme/fonts';
import { getPreferenceColorOverridesCss } from '@/design-system/theme/preferenceColorOverrides';
import { getPreferencesBootScript } from '@/features/settings/utils/preferencesBootScript';

import { Providers } from './providers';

import '@/design-system/theme/fonts.css';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Kokyu',
    template: '%s · Kokyu',
  },
  description: 'Kokyu — respiração, disciplina e equilíbrio para organizar sua vida cotidiana.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'dark light',
  themeColor: '#0D0F16',
};

// Built once per server process: it only depends on constants.
const preferencesBootScript = getPreferencesBootScript();
const preferenceColorOverridesCss = getPreferenceColorOverridesCss();

export default function RootLayout({ children }: LayoutProps<'/'>) {
  // Same <link rel="preload" as="font" crossorigin> tags next/font emitted.
  for (const href of preloadedFontFiles) {
    preload(href, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  }

  return (
    <html lang="pt-BR" className={fontVariables} suppressHydrationWarning>
      <head>
        {/*
         * Applies the saved text size / density / contrast / link and focus
         * preferences to <html> before the first paint (see
         * `getPreferencesBootScript`). Synchronous on purpose: it must run
         * before the body is painted. `suppressHydrationWarning` on <html>
         * already covers these attributes.
         */}
        <script dangerouslySetInnerHTML={{ __html: preferencesBootScript }} />
        {/* Accent/contrast colors for the attributes the script above sets. */}
        <style dangerouslySetInnerHTML={{ __html: preferenceColorOverridesCss }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
