import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { breakpoints, chartColors, getPalette, tokens } from '@silsilalabs/tokens';
import {
  TOUCH_TARGET,
  getNativePalette,
  nativeTokens,
  radius,
  space,
  type,
} from '@silsilalabs/tokens/native';

const read = (specifier) => readFileSync(new URL(import.meta.resolve(specifier)), 'utf8');
const css = read('@silsilalabs/tokens/tokens.css');
const rawJson = JSON.parse(read('@silsilalabs/tokens/tokens.json'));

const luminance = (hex) => {
  assert.match(hex, /^#[0-9a-f]{6}$/i, `Expected 6-digit hex, got ${hex}`);
  const c = hex
    .slice(1)
    .match(/../g)
    .map((part) => parseInt(part, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
};

const contrast = (first, second) => {
  const [low, high] = [luminance(first), luminance(second)].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
};

test('tokens.css uses cascade layers, preserves backward compatibility, and omits dp units', () => {
  assert.match(css, /@layer sl\.reset, sl\.tokens, sl\.components;/);
  assert.match(css, /@layer sl\.tokens \{/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /\.sl-tabular\s*\{\s*font-variant-numeric:\s*tabular-nums;\s*\}/);
  assert.doesNotMatch(css, /\d+dp;/, 'Android dp values must not be emitted to CSS');

  // Backward-compatible v0.3.0 tokens + new v2 tokens
  const requiredCssVars = [
    'highlight',
    'amber',
    'font-ui',
    'font-mono',
    'font-weight-regular',
    'font-weight-medium',
    'font-weight-semibold',
    'font-weight-bold',
    'radius-control',
    'radius-card',
    'radius-sheet',
    'radius-pill',
    'space-1',
    'space-2',
    'space-3',
    'space-4',
    'space-5',
    'space-6',
    'space-7',
    'space-8',
    'type-display-size',
    'type-display-line',
    'type-display-lg-size',
    'type-display-lg-line',
    'type-display-xl-size',
    'type-display-xl-line',
    'type-title-size',
    'type-title-line',
    'type-section-size',
    'type-section-line',
    'type-body-size',
    'type-body-line',
    'type-label-size',
    'type-label-line',
    'type-caption-size',
    'type-caption-line',
    'z-base',
    'z-sticky',
    'z-dropdown',
    'z-overlay',
    'z-modal',
    'z-toast',
    'bp-phone-max',
    'bp-tablet',
    'bp-desktop',
    'duration-fast',
    'duration-base',
    'duration-slow',
    'duration-feedback',
    'ease-standard',
    'ease-enter',
    'ease-exit',
    'ease-emphasized',
    'transition-colors',
    'transition-transform',
    'transition-opacity',
    'transition-shadow',
    'touch-target-web',
    'canvas',
    'surface',
    'surface-raised',
    'sunken',
    'text',
    'muted',
    'faint',
    'line',
    'control-border',
    'focus-ring',
    'scrim',
    'overlay',
    'primary',
    'on-primary',
    'secondary',
    'on-secondary',
    'icon-bg',
    'success-bg',
    'success-fg',
    'success-solid',
    'on-success',
    'warning-bg',
    'warning-fg',
    'warning-solid',
    'on-warning',
    'danger-bg',
    'danger-fg',
    'danger-solid',
    'on-danger',
    'info-bg',
    'info-fg',
    'info-solid',
    'on-info',
    'shadow-sm',
    'shadow-md',
    'shadow-lg',
    'shadow-xl',
  ];
  for (const name of requiredCssVars) {
    assert.ok(css.includes(`--sl-${name}:`), `Missing --sl-${name} in tokens.css`);
  }
  assert.match(css, /@deprecated.*--sl-highlight[\s\S]*--sl-amber:/);
});

test('all active brands, qadr alias, and reserved brands resolve consistently across CSS, TS, and Native', () => {
  for (const brand of [
    'sifr',
    'qadr',
    'zewar',
    'khabar',
    'sabr',
    'future-cobalt',
    'future-terracotta',
  ]) {
    assert.match(css, new RegExp(`\\[data-brand="${brand}"\\]`));
    assert.match(css, new RegExp(`\\[data-brand="${brand}"\\]\\[data-theme="dark"\\]`));
    assert.ok(tokens.brands[brand], `Missing brand ${brand} in tokens.js`);
    assert.ok(nativeTokens.palettes[brand], `Missing brand ${brand} in tokens.native.js`);
  }

  // Exact brand primary values
  assert.equal(getPalette('sifr', 'light').primary, '#54245F');
  assert.deepEqual(getPalette('qadr', 'light'), getPalette('sifr', 'light'));
  assert.deepEqual(getPalette('qadr', 'dark'), getPalette('sifr', 'dark'));
  assert.equal(getPalette('zewar', 'light').primary, '#294C80');
  assert.equal(getPalette('zewar', 'dark').primary, '#AEC9F3');
  assert.equal(getPalette('khabar', 'light').primary, '#7C2345');
  assert.equal(getPalette('khabar', 'dark').primary, '#F2AFC7');
  assert.equal(getPalette('sabr', 'light').primary, '#07564D');
  assert.equal(getPalette('sabr', 'dark').primary, '#80D9C5');
  assert.equal(rawJson.brands['future-cobalt'].status, 'reserved');
  assert.equal(rawJson.brands['future-terracotta'].status, 'reserved');

  // Breakpoints & numeric RN scales
  assert.deepEqual(breakpoints, { phoneMax: 639, tablet: 640, desktop: 1024 });
  assert.equal(TOUCH_TARGET, 48);
  assert.equal(space[4], 16);
  assert.equal(space[8], 64);
  assert.equal(radius.control, 12);
  assert.equal(radius.card, 16);
  assert.equal(radius.sheet, 24);
  assert.equal(radius.pill, 9999);
  assert.deepEqual(type.body, { fontSize: 16, lineHeight: 24 });
});

test('tokens.native.js supports Sabr light, dark, and black OLED palettes with Palette-compatible keys', () => {
  const sabrLight = getNativePalette('sabr', 'light');
  const sabrDark = getNativePalette('sabr', 'dark');
  const sabrBlack = getNativePalette('sabr', 'black');

  assert.equal(sabrLight.dark, false);
  assert.equal(sabrDark.dark, true);
  assert.equal(sabrBlack.dark, true);

  // Sabr OLED black surfaces
  assert.equal(sabrBlack.bg, '#000000');
  assert.equal(sabrBlack.card, '#0E0E11');
  assert.equal(sabrBlack.sunken, '#18181D');
  assert.equal(sabrBlack.border, '#1F1F25');
  assert.equal(sabrBlack.tabBar, '#0E0E11');
  assert.equal(sabrBlack.primary, '#80D9C5');
  assert.equal(sabrBlack.primarySoft, '#193C36');
  assert.equal(sabrLight.good, '#1B623D');
  assert.equal(sabrLight.bad, '#9D332E');
  assert.equal(sabrLight.warn, '#79500D');
  assert.equal(sabrLight.info, '#325A91');
});

for (const mode of ['light', 'dark', 'black']) {
  test(`${mode} mode neutral text, control border, and status pairs pass WCAG contrast`, () => {
    const m = tokens.modes[mode];
    const surfaces = ['canvas', 'surface', 'surface-raised', 'sunken'];

    for (const fg of ['text', 'muted']) {
      for (const bg of surfaces) {
        const ratio = contrast(m[fg], m[bg]);
        assert.ok(
          ratio >= 4.5,
          `${mode} ${fg} (${m[fg]}) on ${bg} (${m[bg]}) = ${ratio.toFixed(2)} < 4.5`,
        );
      }
    }

    for (const bg of ['canvas', 'surface', 'surface-raised']) {
      const ratio = contrast(m['control-border'], m[bg]);
      assert.ok(ratio >= 3.0, `${mode} control-border on ${bg} = ${ratio.toFixed(2)} < 3.0`);
    }

    for (const state of ['success', 'warning', 'danger', 'info']) {
      const softRatio = contrast(m[`${state}-fg`], m[`${state}-bg`]);
      assert.ok(
        softRatio >= 4.5,
        `${mode} ${state}-fg on ${state}-bg = ${softRatio.toFixed(2)} < 4.5`,
      );

      const solidRatio = contrast(m[`on-${state}`], m[`${state}-solid`]);
      assert.ok(
        solidRatio >= 4.5,
        `${mode} on-${state} on ${state}-solid = ${solidRatio.toFixed(2)} < 4.5`,
      );
    }
  });

  for (const brand of Object.keys(tokens.brands)) {
    test(`${brand} (${mode}) brand pairs and focus ring pass WCAG contrast`, () => {
      const p = getPalette(brand, mode);
      assert.ok(
        contrast(p['on-primary'], p.primary) >= 4.5,
        `${brand} ${mode} on-primary/primary = ${contrast(p['on-primary'], p.primary).toFixed(2)}`,
      );
      assert.ok(
        contrast(p['on-secondary'], p.secondary) >= 4.5,
        `${brand} ${mode} on-secondary/secondary = ${contrast(p['on-secondary'], p.secondary).toFixed(2)}`,
      );
      for (const bg of ['canvas', 'surface', 'surface-raised']) {
        const ringRatio = contrast(p['focus-ring'], p[bg]);
        assert.ok(
          ringRatio >= 3.0,
          `${brand} ${mode} focus-ring (${p['focus-ring']}) on ${bg} (${p[bg]}) = ${ringRatio.toFixed(2)} < 3.0`,
        );
      }
    });
  }
}

test('chart colours pass >= 3:1 non-text contrast against light, dark, and black surfaces', () => {
  assert.equal(chartColors.light.length, 8);
  assert.equal(chartColors.dark.length, 8);

  for (const hex of chartColors.light) {
    assert.ok(contrast(hex, tokens.modes.light.surface) >= 3.0, `light chart ${hex} on surface`);
  }
  for (const hex of chartColors.dark) {
    assert.ok(contrast(hex, tokens.modes.dark.surface) >= 3.0, `dark chart ${hex} on dark surface`);
    assert.ok(
      contrast(hex, tokens.modes.black.surface) >= 3.0,
      `dark chart ${hex} on black surface`,
    );
  }
});

test('on-icon stays legible on icon-bg in every brand and theme', () => {
  for (const brand of Object.keys(tokens.brands)) {
    for (const mode of ['light', 'dark', 'black']) {
      const palette = getPalette(brand, mode);
      const ratio = contrast(palette['on-icon'], palette['icon-bg']);
      assert.ok(ratio >= 4.5, `${brand}/${mode} on-icon contrast ${ratio.toFixed(2)} < 4.5`);
      const native = getNativePalette(brand, mode);
      assert.equal(native.onIcon, palette['on-icon'], `${brand}/${mode} native onIcon`);
    }
  }
  assert.match(css, /--sl-on-icon: var\(--sl-canvas\);/);
});

test('tokens.css exposes chart colours as --sl-chart-1..8 per theme', () => {
  const block = (selector) => {
    const start = css.indexOf(`${selector} {`);
    assert.ok(start >= 0, `missing ${selector} block`);
    return css.slice(start, css.indexOf('}', start));
  };
  const root = block(':root');
  const dark = block('[data-theme="dark"]');
  const black = block('[data-theme="black"]');
  chartColors.light.forEach((hex, i) => {
    assert.ok(root.includes(`--sl-chart-${i + 1}: ${hex};`), `light chart-${i + 1}`);
  });
  chartColors.dark.forEach((hex, i) => {
    assert.ok(dark.includes(`--sl-chart-${i + 1}: ${hex};`), `dark chart-${i + 1}`);
    assert.ok(black.includes(`--sl-chart-${i + 1}: ${hex};`), `black chart-${i + 1}`);
  });
});

test('tokens.css defines an explicit light mode so a light scope inside a dark page resets neutrals', () => {
  const lightRule = css.match(/\[data-theme="light"\]\s*\{([^}]*)\}/);
  assert.ok(lightRule, 'expected a [data-theme="light"] rule');
  const body = lightRule[1];
  assert.match(body, /color-scheme: light;/);
  for (const name of ['canvas', 'surface', 'text', 'line', 'primary']) {
    assert.match(body, new RegExp(`--sl-${name}:`), `light rule must set --sl-${name}`);
  }
  // Brand rules must come after it so a branded light scope keeps its brand primary.
  assert.ok(css.indexOf('[data-theme="light"]') < css.indexOf('[data-brand="sabr"]'));
});

test('dark mode follows prefers-color-scheme without JavaScript', () => {
  const start = css.indexOf('@media (prefers-color-scheme: dark)');
  assert.ok(start > 0, 'Missing prefers-color-scheme block');
  // The media block ends at the first closing brace indented like a top-level rule.
  const block = css.slice(start, css.indexOf('\n  }\n', start) + 4);
  const follows = ':where(:not([data-theme]):not([data-theme]:not([data-theme="system"]) *))';

  // <html> with no data-theme (before JS runs) or data-theme="system" gets dark neutrals.
  assert.ok(block.includes(`:root${follows},\n    [data-theme="system"] {`));
  assert.ok(block.includes(`--sl-canvas: ${rawJson.modes.dark.canvas};`));
  assert.ok(block.includes(`--sl-chart-1: ${rawJson.charts.dark[0]};`));
  assert.match(block, /color-scheme: dark;/);

  // Every brand (and alias) gets its dark roles in the same situations.
  for (const [name, entry] of Object.entries(rawJson.brands)) {
    for (const n of [name, ...(entry.aliases ?? [])]) {
      assert.ok(block.includes(`[data-brand="${n}"]${follows}`), `${n} missing system dark`);
      assert.ok(block.includes(`[data-brand="${n}"][data-theme="system"]`));
    }
    assert.ok(block.includes(`--sl-primary: ${entry.dark.primary};`));
  }

  // Neutral var() roles must not be redeclared there, or they would override
  // a brand's light-only roles such as icon-bg.
  assert.doesNotMatch(block, /--sl-icon-bg:/);

  // Explicit data-theme="system" also has a light rule outside the media query,
  // so it resets inherited dark values inside a dark page.
  assert.match(css.slice(0, start), /\[data-theme="system"\] \{\n {4}color-scheme: light;/);
});

test('a branded element in a nested system scope follows the OS under a forced outer theme', () => {
  const start = css.indexOf('@media (prefers-color-scheme: dark)');
  // The media block ends at the first closing brace indented like a top-level rule.
  const block = css.slice(start, css.indexOf('\n  }\n', start) + 4);
  const scopeStart = block.indexOf(
    '@scope ([data-theme="system"]) to ([data-theme]:not([data-theme="system"])) {',
  );
  assert.ok(scopeStart > 0, 'Missing @scope rule for nested system scopes');
  const scoped = block.slice(scopeStart);
  for (const [name, entry] of Object.entries(rawJson.brands)) {
    for (const n of [name, ...(entry.aliases ?? [])]) {
      assert.ok(scoped.includes(`[data-brand="${n}"]:where(:not([data-theme]))`), `${n} missing`);
    }
    assert.ok(scoped.includes(`--sl-primary: ${entry.dark.primary};`));
  }
});

const mixHex = (a, b, amount) =>
  `#${[1, 3, 5]
    .map((i) =>
      Math.round(
        parseInt(a.slice(i, i + 2), 16) * amount + parseInt(b.slice(i, i + 2), 16) * (1 - amount),
      )
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

const resolveRawMode = (name) => {
  const { extends: parent, ...own } = rawJson.modes[name];
  return parent ? { ...resolveRawMode(parent), ...own } : own;
};

test('density modes tighten spacing, and shrink controls on fine pointers only', () => {
  assert.match(
    css,
    /\[data-density="comfortable"\] \{[^}]*--sl-space-4: 16px;[^}]*--sl-touch-target-web: 44px;/,
  );
  const compact = css.slice(css.indexOf('[data-density="compact"] {'));
  assert.match(compact, /^[^}]*--sl-space-4: 12px;[^}]*--sl-touch-target-web: 44px;/);
  assert.match(
    css,
    /@media \(pointer: fine\) \{\s*\[data-density="compact"\] \{\s*--sl-touch-target-web: 36px;/,
  );
  assert.deepEqual(tokens.densities.comfortable.space[4], 16);
  assert.deepEqual(tokens.densities.compact.touchTarget, { coarse: 44, fine: 36 });
  // Compact spacing never goes below the smallest step.
  for (const [key, value] of Object.entries(rawJson.densities.compact)) {
    if (key.startsWith('space-')) assert.ok(Number.parseFloat(value) >= 4, key);
  }
});

test('higher contrast roles meet AAA text and 3:1 non-text contrast in every theme', () => {
  assert.match(css, /\[data-contrast="more"\],\n {2}\[data-contrast="more"\] \[data-theme\] \{/);
  assert.match(css, /@media \(prefers-contrast: more\) \{\n {4}:is\(:root, \[data-theme\]\)/);
  assert.match(css, /--sl-muted: color-mix\(in srgb, var\(--sl-text\) 85%, var\(--sl-canvas\)\);/);

  const more = rawJson.contrast.more;
  for (const mode of ['light', 'dark', 'black']) {
    const colors = resolveRawMode(mode);
    const role = (key) => mixHex(colors[more[key].mix], colors[more[key].with], more[key].amount);
    for (const bg of ['canvas', 'surface', 'surface-raised', 'sunken']) {
      assert.ok(contrast(role('muted'), colors[bg]) >= 7, `${mode} muted on ${bg}`);
      assert.ok(contrast(role('faint'), colors[bg]) >= 4.5, `${mode} faint on ${bg}`);
      assert.ok(contrast(role('line'), colors[bg]) >= 3, `${mode} line on ${bg}`);
      assert.ok(contrast(role('control-border'), colors[bg]) >= 7, `${mode} border on ${bg}`);
    }
  }
});

test('forced colours use system colours and print always uses light colours', () => {
  assert.match(
    css,
    /@media \(forced-colors: active\) \{\s*:root,\s*\[data-theme\] \{\s*--sl-focus-ring: Highlight;/,
  );
  const print = css.slice(css.indexOf('@media print {'));
  assert.ok(print.length > 20, 'Missing print block');
  assert.match(print, /^@media print \{\s*:root,\s*\[data-theme\] \{\s*color-scheme: light;/);
  assert.ok(print.includes(`--sl-canvas: ${rawJson.modes.light.canvas};`));
  assert.ok(print.includes('--sl-shadow-md: none;'));
  for (const [name, entry] of Object.entries(rawJson.brands)) {
    assert.ok(print.includes(`[data-brand="${name}"][data-theme]`), name);
    assert.ok(print.includes(`--sl-primary: ${entry.light.primary};`), name);
  }
});
