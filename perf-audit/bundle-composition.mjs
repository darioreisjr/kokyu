// Breaks down a route's *client* JS by package / source folder, using the
// data written by `next experimental-analyze -o` (Turbopack).
//   node perf-audit/bundle-composition.mjs <route-dir-under-analyze-data> [top=25] [--files]
// e.g. node perf-audit/bundle-composition.mjs login
//      node perf-audit/bundle-composition.mjs app/treinamento 40
// `--files` lists individual source files instead of grouping.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const [routeDir = '', topArg = '25'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const byFile = process.argv.includes('--files');
const dataPath = join(process.cwd(), '.next/diagnostics/analyze/data', routeDir, 'analyze.data');
const buf = readFileSync(dataPath);
const headerLength = buf.readUInt32BE(0);
const data = JSON.parse(buf.subarray(4, 4 + headerLength).toString('utf8'));

const fullPath = new Map();
function pathOf(index) {
  if (fullPath.has(index)) return fullPath.get(index);
  const source = data.sources[index];
  const parent = source.parent_source_index;
  const value =
    parent === undefined || parent === null ? source.path : `${pathOf(parent)}${source.path}`;
  fullPath.set(index, value);
  return value;
}

function group(path) {
  if (byFile) return path;
  const nm = path.lastIndexOf('node_modules/');
  if (nm !== -1) {
    const rest = path.slice(nm + 'node_modules/'.length).split('/');
    const pkg = rest[0].startsWith('@') ? `${rest[0]}/${rest[1]}` : rest[0];
    // Split the big ones one level deeper so MUI/date-fns are attributable.
    if (pkg === '@mui/material' || pkg === '@mui/x-date-pickers' || pkg === '@mui/system') {
      return `${pkg}/${rest[2] ?? ''}`;
    }
    return pkg;
  }
  const src = path.indexOf('src/');
  if (src !== -1) return path.slice(src).split('/').slice(0, 4).join('/');
  return path;
}

const clientOutputs = new Set();
data.output_files.forEach((file, index) => {
  if (file.filename.includes('/static/chunks/')) clientOutputs.add(index);
});

const totals = new Map();
let grand = 0;
for (const part of data.chunk_parts) {
  if (!clientOutputs.has(part.output_file_index)) continue;
  const key = group(pathOf(part.source_index));
  totals.set(key, (totals.get(key) ?? 0) + part.compressed_size);
  grand += part.compressed_size;
}

const top = Number(topArg);
console.log(
  `Client JS for "${routeDir || '/'}" — ${(grand / 1024).toFixed(1)} KB compressed (all client chunks, incl. async)`,
);
for (const [key, size] of [...totals].sort((a, b) => b[1] - a[1]).slice(0, top)) {
  console.log(`${(size / 1024).toFixed(1).padStart(8)} KB  ${key}`);
}
