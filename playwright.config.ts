import { defineConfig, devices } from '@playwright/test';

import { AUTH_STATE_PATH } from './e2e/fixtures/auth';
import { SESSAO_COMPLETA } from './tests/e2e/support/contas';

// 3001 is the only origin the local Supabase accepts as a redirect
// (site_url/additional_redirect_urls in kokyu-sam/supabase/config.toml), so
// the signup confirmation and password-recovery links come back to the app
// under test only on this port.
const PORT = Number(process.env.E2E_PORT ?? 3001);
const baseURL = `http://localhost:${PORT}`;

// Cloudflare's always-pass Turnstile site key: the real key in .env.local
// can't be solved by a headless browser. Set for the build that webServer
// runs; process.env takes precedence over .env.local in Next.
const TURNSTILE_TEST_SITE_KEY = '1x00000000000000000000AA';

const desktop1440 = { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } };
const mobile390 = {
  ...devices['Desktop Chrome'],
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
};

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html', { open: 'never' }]],
  // Client navigations under /app render the layout on the server (/me + flags);
  // with several workers they can take more than the default 5s.
  expect: { timeout: 10_000 },
  use: {
    baseURL,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    // --- tests/e2e: Page Objects + selectors from e2e/seletores.json ---
    { name: 'pw-setup', testDir: './tests/e2e', testMatch: /setup\/.*\.setup\.ts/ },
    {
      name: 'e2e-desktop',
      testDir: './tests/e2e',
      use: { ...desktop1440, storageState: SESSAO_COMPLETA },
      dependencies: ['pw-setup'],
    },
    {
      // Critical flows (auth), the app shell and the avatar crop, at phone width.
      name: 'e2e-mobile',
      testDir: './tests/e2e',
      testMatch: /(autenticacao|area-logada|perfil-avatar)\.spec\.ts/,
      grep: /Proteção de rotas|Login|Cadastro|Perfil incompleto|Logout|Recuperação|App shell|Avatar/,
      use: { ...mobile390, storageState: SESSAO_COMPLETA },
      dependencies: ['pw-setup'],
    },

    // --- e2e/: the original specs ---
    // Logs in once and saves the session for every project below
    // (see e2e/setup/auth.setup.ts); signed-out specs opt out with
    // `test.use(SIGNED_OUT)`.
    { name: 'setup', testMatch: /setup\/.*\.setup\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: AUTH_STATE_PATH },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], storageState: AUTH_STATE_PATH },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], storageState: AUTH_STATE_PATH },
      dependencies: ['setup'],
    },
    {
      name: 'mobile',
      use: { ...devices['iPhone 14'], storageState: AUTH_STATE_PATH },
      dependencies: ['setup'],
    },
    {
      name: 'tablet',
      use: { ...devices['iPad (gen 7)'], storageState: AUTH_STATE_PATH },
      dependencies: ['setup'],
    },
  ],
  webServer: {
    command: `pnpm build && pnpm exec next start -p ${PORT}`,
    url: baseURL,
    env: { NEXT_PUBLIC_TURNSTILE_SITE_KEY: TURNSTILE_TEST_SITE_KEY },
    // Locally a `pnpm dev` on 3001 would be reused; stop it first, since it
    // carries the real Turnstile key from .env.local.
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
