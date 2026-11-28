// Measures client JS from a finished `next build` (Turbopack, App Router).
// Next 16 no longer prints per-route sizes, so this reads the build's own
// manifests instead:
//   First Load JS(route) = rootMainFiles ∪ entryJSFiles of every segment of that route
// Sizes are reported raw and gzip (level 9). Usage:
//   node perf-audit/measure-bundle.mjs [--json out.json]
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import vm from 'node:vm';

const root = process.cwd();
const nextDir = join(root, '.next');
const buildManifest = JSON.parse(readFileSync(join(nextDir, 'build-manifest.json'), 'utf8'));

const sizeCache = new Map();
function sizeOf(file) {
  const normalized = file.replace(/^\/?_next\//, '').replace(/^\//, '');
  if (!sizeCache.has(normalized)) {
    const buf = readFileSync(join(nextDir, normalized));
    sizeCache.set(normalized, { raw: buf.length, gzip: gzipSync(buf, { level: 9 }).length });
  }
  return sizeCache.get(normalized);
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (entry === 'page_client-reference-manifest.js') out.push(full);
  }
  return out;
}

const rootFiles = buildManifest.rootMainFiles;
const routes = [];
for (const manifestPath of walk(join(nextDir, 'server', 'app'))) {
  const sandbox = { globalThis: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(readFileSync(manifestPath, 'utf8'), sandbox);
  for (const [key, manifest] of Object.entries(sandbox.__RSC_MANIFEST)) {
    const files = new Set(rootFiles.map((f) => f.replace(/^static/, 'static')));
    for (const chunks of Object.values(manifest.entryJSFiles ?? {})) {
      for (const chunk of chunks) files.add(chunk.replace(/^\/?_next\//, ''));
    }
    let raw = 0;
    let gzip = 0;
    for (const f of files) {
      const s = sizeOf(f);
      raw += s.raw;
      gzip += s.gzip;
    }
    const route = key.replace(/\/page$/, '') || '/';
    routes.push({ route, files: files.size, raw, gzip });
  }
}
routes.sort((a, b) => b.gzip - a.gzip);

const chunkDir = join(nextDir, 'static', 'chunks');
const allChunks = [];
(function collect(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) collect(full);
    else if (entry.endsWith('.js')) {
      const rel = relative(nextDir, full).split(sep).join('/');
      allChunks.push({ file: rel, ...sizeOf(rel) });
    }
  }
})(chunkDir);
allChunks.sort((a, b) => b.raw - a.raw);

let sharedRaw = 0;
let sharedGzip = 0;
for (const f of rootFiles) {
  const s = sizeOf(f);
  sharedRaw += s.raw;
  sharedGzip += s.gzip;
}

const kb = (n) => (n / 1024).toFixed(1);
const total = allChunks.reduce((acc, c) => ({ raw: acc.raw + c.raw, gzip: acc.gzip + c.gzip }), {
  raw: 0,
  gzip: 0,
});
const result = {
  totalChunks: allChunks.length,
  totalRaw: total.raw,
  totalGzip: total.gzip,
  sharedRaw,
  sharedGzip,
  largestChunks: allChunks.slice(0, 10),
  routes,
};

console.log(
  `Chunks: ${allChunks.length} | total ${kb(total.raw)} KB raw / ${kb(total.gzip)} KB gzip`,
);
console.log(`Shared by all (rootMainFiles): ${kb(sharedRaw)} KB raw / ${kb(sharedGzip)} KB gzip`);
console.log('\nLargest chunks (raw / gzip):');
for (const c of result.largestChunks) console.log(`  ${c.file}  ${kb(c.raw)} / ${kb(c.gzip)}`);
console.log('\nFirst Load JS per route (gzip KB, raw KB, files):');
for (const r of routes)
  console.log(
    `  ${r.route.padEnd(48)} ${kb(r.gzip).padStart(7)}  ${kb(r.raw).padStart(8)}  ${r.files}`,
  );

const jsonIdx = process.argv.indexOf('--json');
if (jsonIdx !== -1) writeFileSync(process.argv[jsonIdx + 1], JSON.stringify(result, null, 2));

// `--budget <file>`: fail (exit 1) when any measured gzip value exceeds
// its budget. Budget keys, all in KB gzip: maxRouteFirstLoad,
// medianRouteFirstLoad, shared, total.
const budgetIdx = process.argv.indexOf('--budget');
if (budgetIdx !== -1) {
  const budget = JSON.parse(readFileSync(process.argv[budgetIdx + 1], 'utf8'));
  const sortedRoutes = routes.map((r) => r.gzip).sort((a, b) => a - b);
  const actual = {
    maxRouteFirstLoad: sortedRoutes[sortedRoutes.length - 1],
    medianRouteFirstLoad: sortedRoutes[Math.floor(sortedRoutes.length / 2)],
    shared: sharedGzip,
    total: total.gzip,
  };
  let failed = false;
  console.log('\nBundle budget (KB gzip):');
  for (const [key, limitKb] of Object.entries(budget.limitsKbGzip)) {
    const valueKb = actual[key] / 1024;
    const ok = valueKb <= limitKb;
    failed ||= !ok;
    console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${key.padEnd(22)} ${valueKb.toFixed(1)} / ${limitKb}`);
  }
  if (failed) {
    console.error(
      '\nBundle budget exceeded. If the growth is intended, update perf-audit/bundle-budget.json.',
    );
    process.exit(1);
  }
}
