import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(import.meta.resolve(path)), 'utf8');
const tokens = JSON.parse(read('@silsilalabs/ui/tokens.json'));
const css = read('@silsilalabs/ui/tokens.css');
const luminance = (hex) => {
  assert.match(hex, /^#[0-9a-f]{6}$/i);
  const c = hex.slice(1).match(/../g).map((part) => parseInt(part, 16) / 255)
    .map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
};
const contrast = (first, second) => {
  const [low, high] = [luminance(first), luminance(second)].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
};

test('public package includes both approved logo exports and semantic CSS', () => {
  for (const brand of ['qadr', 'sabr']) {
    assert.match(read(`@silsilalabs/ui/logos/${brand}.svg`), /<svg\b/);
    assert.match(css, new RegExp(`\\[data-brand="${brand}"\\]\\[data-theme="dark"\\]`));
  }
  for (const role of ['canvas', 'surface', 'text', 'muted', 'primary', 'on-primary', 'secondary', 'on-secondary', 'line', 'control-border']) {
    assert.ok(css.includes(`--sl-${role}:`), role);
  }
  assert.equal(tokens.brands.qadr.light.primary, '#54245F');
  assert.equal(tokens.brands.sabr.light.primary, '#07564D');
  assert.equal(tokens.brands['future-cobalt'].status, 'reserved');
  assert.equal(tokens.brands['future-terracotta'].status, 'reserved');
});

test('studio mark and lockups resolve without changing product tokens', () => {
  for (const file of ['silsila.svg', 'silsila-mark-ink.svg', 'silsila-lockup.svg', 'silsila-lockup-on-dark.svg']) {
    const svg = read(`@silsilalabs/ui/logos/${file}`);
    assert.match(svg, /<svg\b/);
    assert.match(svg, /Silsila Labs/);
    assert.doesNotMatch(svg, /<script\b|<image\b|<text\b/);
  }
});

for (const [mode, neutral] of Object.entries(tokens.modes)) {
  test(`${mode} shared text, status, and control pairs pass contrast thresholds`, () => {
    for (const fg of ['text','muted','control-border']) {
      for (const bg of ['canvas','surface']) {
        assert.ok(contrast(neutral[fg], neutral[bg]) >= (fg === 'control-border' ? 3 : 4.5), `${fg} on ${bg}`);
      }
    }
    for (const state of ['success', 'warning', 'danger', 'info']) {
      assert.ok(contrast(neutral[`${state}-fg`], neutral[`${state}-bg`]) >= 4.5, state);
    }
  });
  for (const [brand, entry] of Object.entries(tokens.brands)) {
    test(`${brand} ${mode} brand foreground/background pairs pass AA text contrast`, () => {
      for (const role of ['primary','secondary']) {
        assert.ok(contrast(entry[mode][`on-${role}`], entry[mode][role]) >= 4.5, role);
      }
    });
  }
}

test('product logo variants preserve the original mark geometry', () => {
  const paths = (svg) => [...svg.matchAll(/<path\b[^>]*\sd="([^"]+)"/gs)].slice(0, 2).map((m) => m[1]);
  for (const name of ['qadr', 'sabr']) {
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
