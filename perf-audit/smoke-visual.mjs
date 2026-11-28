// Visual + console smoke check of the pages reachable without a backend,
// against an already-running `next start`. Used to compare a build before
// and after a bundle-level change (screenshots must match, no new errors).
//   node perf-audit/smoke-visual.mjs <baseUrl> <outDir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { chromium } from '@playwright/test';

const [baseUrl, outDir] = process.argv.slice(2);
// Long enough for the slowest entrance animation to finish when motion is on.
const SETTLE_MS = process.env.SMOKE_MOTION === 'full' ? 3000 : 1500;
mkdirSync(outDir, { recursive: true });

const pages = [
  { name: 'login', path: '/login' },
  { name: 'create-account', path: '/create-account' },
  { name: 'forgot-password', path: '/forgot-password' },
  { name: 'reset-password', path: '/reset-password' },
  { name: 'not-found', path: '/esta-rota-nao-existe' },
];

const browser = await chromium.launch();
const report = {};
for (const viewport of [
  { label: 'desktop', width: 1366, height: 900 },
  { label: 'mobile', width: 390, height: 844 },
]) {
  for (const { name, path } of pages) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      // SMOKE_MOTION=full exercises the real animations instead of the reduced-motion path.
      reducedMotion: process.env.SMOKE_MOTION === 'full' ? 'no-preference' : 'reduce',
    });
    // Third-party captcha renders a nondeterministic iframe — keep it out of the comparison.
    await context.route(/challenges\.cloudflare\.com/, (route) => route.abort());
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
    page.on('console', (message) => {
      if (
        message.type() === 'error' &&
        !/cloudflare|turnstile|ERR_FAILED|54321/i.test(message.text())
      ) {
        errors.push(`console: ${message.text()}`);
      }
    });
    await page.goto(`${baseUrl}${path}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(SETTLE_MS);
    await page.screenshot({ path: join(outDir, `${viewport.label}-${name}.png`), fullPage: true });

    if (name === 'create-account') {
      // Exercise the MUI DatePicker (the heaviest module the bundle change moves around).
      const openPicker = page.getByRole('button', { name: /escolher data|choose date/i }).first();
      if (await openPicker.count()) {
        await openPicker.click();
        await page.waitForTimeout(800);
        await page.screenshot({
          path: join(outDir, `${viewport.label}-create-account-picker.png`),
        });
        await page.keyboard.press('Escape');
      } else {
        errors.push('date picker trigger not found');
      }
    }
    if (name === 'login') {
      // Client-side navigation between auth screens runs the page
      // transition (AnimatePresence) — check it settles on the new page.
      await page
        .getByRole('link', { name: /criar conta/i })
        .first()
        .click();
      await page.waitForURL('**/create-account');
      await page.waitForTimeout(SETTLE_MS);
      await page.screenshot({
        path: join(outDir, `${viewport.label}-login-to-create-account.png`),
        fullPage: true,
      });
    }
    report[`${viewport.label}-${name}`] = errors;
    await context.close();
  }
}
await browser.close();
writeFileSync(join(outDir, 'errors.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
