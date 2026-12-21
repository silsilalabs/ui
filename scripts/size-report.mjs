#!/usr/bin/env node
/**
 * Bundle budget for @silsilalabs/ui.
 *
 * For every JS subpath export (and the CSS files), bundles the built dist entry on its
 * own, the way an app would get it, minifies it and measures the gzip size. React and
 * React DOM are left out (every app already has them); everything else the subpath
 * loads with it, such as react-aria-components, lucide icons and tokens, is counted.
 * Code behind a lazy import() (per-brand logo assets) is not part of the initial load
 * and is not counted against the subpath that imports it.
 *
 * Fails when a subpath is over its budget in packages/ui/size-budget.json. Subpaths with
 * no budget of their own get the default budget, so a new component is checked at once.
 *
 *   node scripts/size-report.mjs            check and print the report
 *   node scripts/size-report.mjs --update   rewrite budgets as current size + headroom
 *   node scripts/size-report.mjs --json out.json   also write the raw numbers
 *
 * Run `npm run build` first. In CI the report is also written to the job summary.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

const ROOT = resolve(import.meta.dirname, '..');
const PKG_DIR = resolve(ROOT, 'packages/ui');
const BUDGET_PATH = resolve(PKG_DIR, 'size-budget.json');
const pkg = JSON.parse(readFileSync(resolve(PKG_DIR, 'package.json'), 'utf8'));

const args = process.argv.slice(2);
const update = args.includes('--update');
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : undefined;

/** Peer dependencies every consumer already ships. */
const EXTERNAL = ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/client'];
/** Room left above the current size when budgets are rewritten with --update. */
const HEADROOM = 1.1;
const ROUND_TO = 256;

function entries() {
  const out = [];
  for (const [subpath, target] of Object.entries(pkg.exports)) {
    const file = typeof target === 'string' ? target : target.import;
    if (!file) continue;
    if (file.endsWith('.js')) out.push({ subpath, file, kind: 'js' });
    else if (file.endsWith('.css')) out.push({ subpath, file, kind: 'css' });
  }
  return out.sort((a, b) => a.subpath.localeCompare(b.subpath));
}

async function measure({ file, kind }) {
  const abs = resolve(PKG_DIR, file);
  let code;
  if (kind === 'js') {
    const result = await build({
      entryPoints: [abs],
      bundle: true,
      minify: true,
      format: 'esm',
      platform: 'browser',
      target: 'es2022',
      write: false,
      // Lazy import() targets (such as per-brand logo assets) become their own chunks
      // and are not counted: only what loads with the subpath is measured.
      splitting: true,
      outdir: resolve(ROOT, '.size-report'),
      metafile: true,
      external: EXTERNAL,
      // Component CSS ships once in styles.css; it is measured on its own.
      loader: { '.css': 'empty', '.svg': 'text' },
      define: { 'process.env.NODE_ENV': '"production"' },
      logLevel: 'silent',
      absWorkingDir: dirname(abs),
    });
    const [entryOut] = Object.entries(result.metafile.outputs).find(
      ([, out]) => out.entryPoint !== undefined,
    );
    const entryPath = resolve(dirname(abs), entryOut);
    const file = result.outputFiles.find((f) => f.path === entryPath);
    if (!file) throw new Error(`No entry output for ${abs}`);
    code = file.contents;
  } else {
    const result = await build({
      entryPoints: [abs],
      bundle: true,
      minify: true,
      write: false,
      logLevel: 'silent',
    });
    code = result.outputFiles[0].contents;
  }
  return { min: code.byteLength, gzip: gzipSync(code, { level: 9 }).byteLength };
}

const kB = (n) => `${(n / 1024).toFixed(2)} kB`;
const roundUp = (n) => Math.ceil(n / ROUND_TO) * ROUND_TO;

const budgetFile = JSON.parse(readFileSync(BUDGET_PATH, 'utf8'));
const results = [];
for (const entry of entries()) {
  const size = await measure(entry);
  const own = budgetFile.budgets[entry.subpath];
  const budget = own ?? budgetFile.default[entry.kind];
  results.push({ ...entry, ...size, budget, defaulted: own === undefined });
}

if (update) {
  const budgets = {};
  for (const r of results) budgets[r.subpath] = roundUp(r.gzip * HEADROOM);
  writeFileSync(BUDGET_PATH, `${JSON.stringify({ ...budgetFile, budgets }, null, 2)}\n`, 'utf8');
  console.log(`Updated ${results.length} budgets in ${BUDGET_PATH}`);
}

const over = update ? [] : results.filter((r) => r.gzip > r.budget);
const rows = results
  .slice()
  .sort((a, b) => b.gzip - a.gzip)
  .map((r) => {
    const status = update
      ? 'updated'
      : r.gzip > r.budget
        ? '❌ over'
        : r.defaulted
          ? '⚠️ default budget'
          : '✅';
    const used = `${Math.round((r.gzip / r.budget) * 100)}%`;
    return `| \`${r.subpath}\` | ${kB(r.min)} | ${kB(r.gzip)} | ${kB(r.budget)} | ${used} | ${status} |`;
  });

const markdown = [
  '## @silsilalabs/ui bundle size',
  '',
  'Each subpath bundled on its own (minified, React excluded, lazy chunks not counted), gzip level 9.',
  'Budgets: `packages/ui/size-budget.json`.',
  '',
  '| Subpath | Minified | Gzip | Budget | Used | Status |',
  '| --- | ---: | ---: | ---: | ---: | --- |',
  ...rows,
  '',
  over.length
    ? `**${over.length} subpath(s) over budget.** If the growth is intended, raise the budget in \`packages/ui/size-budget.json\` in the same pull request and say why.`
    : `All ${results.length} subpaths are within budget.`,
  '',
].join('\n');

console.log(markdown);
if (process.env['GITHUB_STEP_SUMMARY'])
  appendFileSync(process.env['GITHUB_STEP_SUMMARY'], markdown);
if (jsonOut) {
  writeFileSync(
    jsonOut,
    `${JSON.stringify(
      results.map(({ subpath, kind, min, gzip, budget }) => ({ subpath, kind, min, gzip, budget })),
      null,
      2,
    )}\n`,
  );
}

if (over.length) {
  for (const r of over) {
    console.error(
      `::error title=Bundle budget exceeded::${r.subpath} is ${kB(r.gzip)} gzip, budget ${kB(r.budget)}`,
    );
  }
  process.exit(1);
}
