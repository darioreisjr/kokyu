// Runs Lighthouse (mobile preset, simulated throttling — the CLI default)
// N times per route against an already-running `next start`, and prints
// the median LCP / TBT / CLS / TTI / score. Requires Chrome installed.
//   node perf-audit/run-lighthouse.mjs <baseUrl> <outJson> <runs> <route...>
// e.g. node perf-audit/run-lighthouse.mjs http://localhost:3200 lh.json 3 /login /create-account
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [baseUrl, outJson, runsArg, ...routes] = process.argv.slice(2);
const runs = Number(runsArg);
const workDir = mkdtempSync(join(tmpdir(), 'lh-'));
const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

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
        // LH_PORT: attach to an already-running Chrome (e.g. one a person signed in
        // to by hand, for authenticated routes) instead of launching a fresh one.
        process.env.LH_PORT ? `--port=${process.env.LH_PORT}` : '--chrome-flags=--headless=new',
        '--quiet',
      ],
      { stdio: 'inherit', shell: process.platform === 'win32' },
    );
    const report = JSON.parse(readFileSync(out, 'utf8'));
    const finalPath = new URL(report.finalDisplayedUrl ?? report.finalUrl).pathname;
    if (finalPath !== route) {
      console.error(`${route} ended on ${finalPath} (redirected, e.g. signed out). Aborting.`);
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
