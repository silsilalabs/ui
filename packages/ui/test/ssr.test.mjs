// Server rendering safety: every subpath imports in plain Node (no window or
// document), and the main components render to a string on the server.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

test('no global DOM in this test process', () => {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
});

test('every JavaScript subpath imports without touching window or document', async () => {
  const failures = [];
  for (const [subpath, target] of Object.entries(pkg.exports)) {
    const file = typeof target === 'string' ? target : target.import;
    if (!file || !/\.m?js$/.test(file) || file.startsWith('./build/')) continue;
    const specifier = subpath === '.' ? '@silsilalabs/ui' : `@silsilalabs/ui/${subpath.slice(2)}`;
    try {
      await import(specifier);
    } catch (error) {
      failures.push(`${specifier}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  assert.deepEqual(failures, []);
});

test('core components render to a string on the server', async () => {
  const ui = await import('@silsilalabs/ui');
  const options = [
    { value: 'a', label: 'Groceries' },
    { value: 'b', label: 'Dining' },
  ];
  const tree = h(
    ui.ThemeProvider,
    { brand: 'sifr', theme: 'system', locale: 'ar' },
    h(ui.Heading, { level: 1 }, 'Overview'),
    h(ui.Button, null, 'Save'),
    h(ui.TextField, { label: 'Name' }),
    h(ui.Select, { label: 'Category', options }),
    h(ui.Combobox, { label: 'Payee', options }),
    h(ui.DatePicker, { label: 'Date' }),
    h(ui.Dialog, { open: false, onOpenChange: () => {}, title: 'Edit' }, 'Body'),
    h(ui.Tabs, { items: [{ id: 'a', label: 'A', content: 'One' }] }),
    h(ui.Table, {
      ariaLabel: 'Rows',
      columns: [{ id: 'n', header: 'Name', cell: (r) => r.n }],
      rows: [{ id: '1', n: 'One' }],
      getRowId: (r) => r.id,
    }),
    h(ui.BarChart, {
      label: 'Spend by month',
      data: [{ label: 'Jan', value: 10 }],
    }),
    h(ui.AppIcon, { brand: 'sifr' }),
  );
  const html = renderToString(tree);
  assert.match(html, /Overview/);
  assert.match(html, /Groceries|Category/);
});
