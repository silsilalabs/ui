import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { transformSync } from 'esbuild';
import { silsilaLocales, trimLocaleTable } from '../build/locales-plugin.mjs';

const require = createRequire(import.meta.url);
const tableFile = require
  .resolve('react-aria-components')
  .replace(/[\\/]dist[\\/].*$/, '/dist/private/intlStrings.mjs');
const table = readFileSync(tableFile, 'utf8');

test('keeps en-US and Arabic, drops other locales, and stays valid JavaScript', () => {
  const out = trimLocaleTable(table, ['en', 'ar']);
  assert.ok(out);
  assert.match(out, /"ar-AE":/);
  assert.match(out, /"en-US":/);
  assert.doesNotMatch(out, /"de-DE":|"ja-JP":|de-DE\.mjs/);
  assert.doesNotThrow(() => transformSync(out, { format: 'esm', loader: 'js' }));
});

test('en-US stays as the fallback whatever languages are kept', () => {
  const out = trimLocaleTable(table, ['fr']);
  assert.match(out, /"en-US":/);
  assert.match(out, /"fr-FR":/);
  assert.doesNotMatch(out, /"ar-AE":/);
});

test('the plugin only touches react-aria strings tables', () => {
  const plugin = silsilaLocales();
  assert.equal(plugin.transform(table, '/app/src/intlStrings.mjs'), null);
  assert.equal(plugin.transform('export default 1;', tableFile), null);
  const result = plugin.transform(table, tableFile);
  assert.ok(result && result.code.length < table.length);
});
