import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import StyleDictionary from 'style-dictionary';

const dist = new URL('../dist/', import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, dist), 'utf8'));
const css = readFileSync(new URL('tokens.css', dist), 'utf8');

async function build(sets) {
  const sd = new StyleDictionary({
    source: sets.map((set) => new URL(`dtcg/${set}.json`, dist).pathname),
    usesDtcg: true,
    log: { verbosity: 'silent', warnings: 'disabled' },
    platforms: {
      js: { transforms: ['name/kebab'], files: [] },
    },
  });
  const dictionary = await sd.getPlatformTokens('js');
  return Object.fromEntries(dictionary.allTokens.map((token) => [token.name, token.$value]));
}

test('every theme in $themes.json names token sets that exist', () => {
  const order = read('dtcg/$metadata.json').tokenSetOrder;
  for (const theme of read('dtcg/$themes.json')) {
    for (const set of Object.keys(theme.selectedTokenSets)) {
      assert.ok(order.includes(set), `${theme.name} uses unknown set ${set}`);
    }
  }
});

test('Style Dictionary builds the Sifr light theme with the same values as tokens.css', async () => {
  const tokens = await build(['core', 'mode/light', 'brand/sifr/light']);
  assert.equal(tokens['color-primary'], '#54245F');
  assert.equal(tokens['color-focus-ring'], '#54245F');
  assert.equal(tokens['space-4'], '16px');
  assert.match(css, /--sl-space-4: 16px;/);
  assert.equal(tokens['duration-feedback'], '2000ms');
  assert.deepEqual(tokens['easing-standard'], [0.2, 0, 0, 1]);
  const surface = /:root,\s*\[data-theme="light"\][^{]*\{[^}]*--sl-surface: (#[0-9A-F]+);/i.exec(
    css,
  );
  if (surface) assert.equal(tokens['color-surface'], surface[1]);
});

test('the neutral brand resolves its accents from the theme', async () => {
  const light = await build(['core', 'mode/light', 'brand/neutral']);
  const dark = await build(['core', 'mode/dark', 'brand/neutral']);
  assert.equal(light['color-primary'], light['color-text']);
  assert.equal(dark['color-primary'], dark['color-text']);
  assert.notEqual(light['color-primary'], dark['color-primary']);
});

test('black theme keeps dark roles and its own surfaces', async () => {
  const black = await build(['core', 'mode/black', 'brand/sabr/dark']);
  const dark = await build(['core', 'mode/dark', 'brand/sabr/dark']);
  assert.equal(black['color-text'], dark['color-text']);
  assert.notEqual(black['color-canvas'], dark['color-canvas']);
  assert.equal(black['color-primary'], dark['color-primary']);
});
