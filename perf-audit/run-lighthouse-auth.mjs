// Lighthouse on authenticated routes (`/app/**`) of a deployed environment.
// Signs in once through the real login form with Playwright (real Chrome, so
// the Turnstile captcha can clear), then hands the session cookies to each
// Lighthouse run as a `Cookie` header. Same preset/median logic as
// run-lighthouse.mjs.
//
// Credentials come from `.env.lighthouse.local` (ignored by git), never from
// the command line:
//   LH_EMAIL=...
//   LH_PASSWORD=...
//
//   node perf-audit/run-lighthouse-auth.mjs <baseUrl> <outJson> <runs> <route...>
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { chromium } from '@playwright/test';

const [baseUrl, outJson, runsArg, ...routes] = process.argv.slice(2);
const runs = Number(runsArg);

const envFile = join(process.cwd(), '.env.lighthouse.local');
if (!existsSync(envFile)) {
  console.error('Missing .env.lighthouse.local with LH_EMAIL and LH_PASSWORD.');
  process.exit(1);
}
const env = Object.fromEntries(
  readFileSync(envFile, 'utf8')
    .split(/\r?\n/)
    .filter((line) => /^\s*LH_[A-Z]+\s*=/.test(line))
    .map((line) => {
      const index = line.indexOf('=');
      return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
    }),
);
if (!env.LH_EMAIL || !env.LH_PASSWORD) {
  console.error('.env.lighthouse.local must define LH_EMAIL and LH_PASSWORD.');
  process.exit(1);
}

// 1. Sign in through the real form.
const browser = await chromium.launch({ channel: 'chrome', headless: false });
const context = await browser.newContext();
const page = await context.newPage();
await page.goto(`${baseUrl}/login`, { waitUntil: 'domcontentloaded' });
await page.getByLabel(/e-mail/i).fill(env.LH_EMAIL);
await page.getByLabel(/senha/i).first().fill(env.LH_PASSWORD);
const submit = page.getByRole('button', { name: /^entrar$/i });
await submit.click();
try {
  await page.waitForURL((url) => url.pathname.startsWith('/app'), { timeout: 60_000 });
} catch {
  console.error(
    `Login did not reach /app (still on ${new URL(page.url()).pathname}). ` +
      'The captcha may have blocked the automated browser, or the credentials are wrong.',
  );
  await browser.close();
  process.exit(1);
}
const host = new URL(baseUrl).hostname;
const cookies = (await context.cookies()).filter((cookie) =>
  host.endsWith(cookie.domain.replace(/^\./, '')),
);
await browser.close();
const cookieHeader = cookies.map((cookie) => `${cookie.name}=${cookie.value}`).join('; ');

// 2. Lighthouse per route, with the session cookie on every request.
const workDir = mkdtempSync(join(tmpdir(), 'lh-auth-'));
const headersFile = join(workDir, 'headers.json');
writeFileSync(headersFile, JSON.stringify({ Cookie: cookieHeader }));
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

const results = {};
for (const route of routes) {
  const samples = [];
  for (let i = 0; i < runs; i++) {
    const out = join(workDir, `${route.replaceAll('/', '_')}-${i}.json`);
    execFileSync(
      process.platform === 'win32' ? 'npx.cmd' : 'npx',
      [
        '-y',
        'lighthouse@12.8.2',
        `${baseUrl}${route}`,
        '--only-categories=performance',
        '--output=json',
        `--output-path=${out}`,
        `--extra-headers=${headersFile}`,
        '--chrome-flags=--headless=new',
        '--quiet',
      ],
      { stdio: 'inherit', shell: process.platform === 'win32' },
    );
    const report = JSON.parse(readFileSync(out, 'utf8'));
    const finalPath = new URL(report.finalDisplayedUrl ?? report.finalUrl).pathname;
    if (!finalPath.startsWith('/app')) {
      console.error(`${route} ended on ${finalPath}: the session was not accepted. Aborting.`);
      process.exit(1);
    }
    const a = report.audits;
    samples.push({
      score: Math.round(report.categories.performance.score * 100),
      lcp: a['largest-contentful-paint'].numericValue,
      tbt: a['total-blocking-time'].numericValue,
      cls: a['cumulative-layout-shift'].numericValue,
      tti: a.interactive.numericValue,
    });
  }
  results[route] = {
    runs: samples,
    median: Object.fromEntries(
      ['score', 'lcp', 'tbt', 'cls', 'tti'].map((k) => [k, median(samples.map((s) => s[k]))]),
    ),
  };
  const m = results[route].median;
  console.log(
    `${route}: score ${m.score} | LCP ${(m.lcp / 1000).toFixed(2)}s | TBT ${Math.round(m.tbt)}ms | CLS ${m.cls.toFixed(3)} | TTI ${(m.tti / 1000).toFixed(2)}s`,
  );
}
writeFileSync(outJson, JSON.stringify(results, null, 2));
