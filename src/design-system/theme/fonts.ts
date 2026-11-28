import { IBM_Plex_Mono, Inter, Manrope } from 'next/font/google';

/** Body copy, form fields and UI chrome. */
export const kokyuSans = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-kokyu-sans',
  display: 'swap',
});

/** Page titles and the Kokyu wordmark — geometric, set at 500, never heavy. */
export const kokyuDisplay = Manrope({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-kokyu-display',
  display: 'swap',
});

/** Times, durations, counts and timers — always tabular. */
export const kokyuMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-kokyu-mono',
  display: 'swap',
});

export const fontVariables = `${kokyuSans.variable} ${kokyuDisplay.variable} ${kokyuMono.variable}`;
