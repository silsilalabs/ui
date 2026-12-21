import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (specifier) => readFileSync(new URL(import.meta.resolve(specifier)), 'utf8');

test('@silsilalabs/ui preserves v0.3.0 tokens.css, tokens.json, and logo exports', () => {
  const uiCss = read('@silsilalabs/ui/tokens.css');
  const tokensCss = read('@silsilalabs/tokens/tokens.css');
  assert.equal(
    uiCss,
    tokensCss,
    '@silsilalabs/ui/tokens.css must stay identical to @silsilalabs/tokens/tokens.css',
  );

  const uiJson = JSON.parse(read('@silsilalabs/ui/tokens.json'));
  assert.equal(uiJson.brands.sifr.light.primary, '#54245F');
  assert.equal(uiJson.brands.sabr.light.primary, '#07564D');

  for (const brand of ['qadr', 'sabr']) {
    assert.match(read(`@silsilalabs/ui/logos/${brand}.svg`), /<svg\b/);
    assert.match(uiCss, new RegExp(`\\[data-brand="${brand}"\\]\\[data-theme="dark"\\]`));
  }
});

test('studio mark and lockups resolve without scripts, images, or live text', () => {
  for (const file of [
    'silsila.svg',
    'silsila-mark-ink.svg',
    'silsila-lockup.svg',
    'silsila-lockup-on-dark.svg',
  ]) {
    const svg = read(`@silsilalabs/ui/logos/${file}`);
    assert.match(svg, /<svg\b/);
    assert.match(svg, /Silsila Labs/);
    assert.doesNotMatch(svg, /<script\b|<image\b|<text\b/);
  }
});

test('product logo variants preserve the original mark geometry', () => {
  const paths = (svg) =>
    [...svg.matchAll(/<path\b[^>]*\sd="([^"]+)"/gs)].slice(0, 2).map((m) => m[1]);
  for (const name of ['qadr', 'sabr', 'sifr', 'zewar', 'khabar']) {
    const original = paths(read(`@silsilalabs/ui/logos/${name}.svg`));
    assert.equal(original.length, 2);
    for (const kind of ['mark-ink', 'lockup', 'lockup-on-dark']) {
      const svg = read(`@silsilalabs/ui/logos/${name}-${kind}.svg`);
      assert.deepEqual(paths(svg), original, `${name} ${kind}`);
      assert.doesNotMatch(svg, /<(script|image|text)\b/);
      if (kind === 'mark-ink') assert.doesNotMatch(svg, /#F2B843/i);
    }
  }
});

test('AppIcon and Logo do not bundle every brand logo into their own modules', () => {
  const appIcon = read('@silsilalabs/ui/app-icon');
  const logo = read('@silsilalabs/ui/logo');
  const loader = read('@silsilalabs/ui/logo-loader');
  for (const code of [appIcon, logo, loader]) {
    assert.doesNotMatch(code, /data:image\/svg|<svg/);
  }
  // Khabar's mark is a proposal: shipped as an opt-in module, never auto-loaded.
  assert.doesNotMatch(loader, /import\(\s*["']\.\/logo-assets\/khabar\.js["']\s*\)/);
  assert.match(read('@silsilalabs/ui/logo-assets/khabar'), /data:image\/svg|\.svg/);
  for (const brand of ['silsila', 'qadr', 'sabr', 'sifr', 'zewar']) {
    assert.match(loader, new RegExp(`import\\(\\s*["']\\./logo-assets/${brand}\\.js["']\\s*\\)`));
    assert.match(read(`@silsilalabs/ui/logo-assets/${brand}`), /data:image\/svg|\.svg/);
  }
});

test('AppIcon colours its icon with --sl-on-icon, not --sl-on-primary', () => {
  const styles = read('@silsilalabs/ui/styles.css');
  const block = styles.match(/\.sl-app-icon\s*\{[^}]*\}/)?.[0] ?? '';
  assert.match(block, /color:\s*var\(--sl-on-icon\)/);
});

test('Sifr, Zewar and Khabar ship a full logo set with their own wordmark and tile colour', () => {
  const tokens = JSON.parse(read('@silsilalabs/ui/tokens.json'));
  for (const [brand, name] of [
    ['sifr', 'Sifr'],
    ['zewar', 'Zewar'],
    ['khabar', 'Khabar'],
  ]) {
    const tile = tokens.brands[brand].light['icon-bg'];
    assert.match(read(`@silsilalabs/ui/logos/${brand}.svg`), new RegExp(`fill="${tile}"`, 'i'));
    for (const kind of ['lockup', 'lockup-on-dark']) {
      const svg = read(`@silsilalabs/ui/logos/${brand}-${kind}.svg`);
      assert.match(svg, new RegExp(`<title[^>]*>${name}</title>`));
      assert.match(svg, new RegExp(`aria-label="${name}"`));
    }
  }
});
