import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  TABULAR,
  TOUCH_TARGET,
  duration,
  easing,
  fontWeight,
  getNativeChartColors,
  getNativePalette,
  getNativeTheme,
  isNativeBrandName,
  isNativeThemeMode,
  nativeBrands,
  nativeThemeModes,
  nativeTokens,
  radius,
  shadows,
  space,
  type,
  zIndex,
} from '@silsilalabs/tokens/native';
import * as native from '@silsilalabs/tokens/native';

const read = (specifier) => readFileSync(new URL(import.meta.resolve(specifier)), 'utf8');
const raw = JSON.parse(read('@silsilalabs/tokens/tokens.json'));
const nativeDts = readFileSync(new URL('../dist/tokens.native.d.ts', import.meta.url), 'utf8');
const nativeTs = readFileSync(new URL('../dist/tokens.native.ts', import.meta.url), 'utf8');

const COLOR = /^(#[0-9A-F]{6}|rgba\(\d{1,3}, \d{1,3}, \d{1,3}, (0|1|0?\.\d+)\))$/i;

const expectedBrands = [
  'neutral',
  ...Object.entries(raw.brands).flatMap(([name, entry]) => [name, ...(entry.aliases ?? [])]),
];

test('nativeBrands and nativeThemeModes list every brand (with aliases) and mode', () => {
  assert.deepEqual([...nativeBrands].sort(), [...expectedBrands].sort());
  assert.deepEqual([...nativeThemeModes], ['light', 'dark', 'black']);
  assert.deepEqual(Object.keys(nativeTokens.palettes).sort(), [...expectedBrands].sort());
});

test('every brand x mode palette is a plain object of valid colours with the same keys', () => {
  const referenceKeys = Object.keys(getNativePalette('neutral', 'light')).sort();
  for (const brand of nativeBrands) {
    for (const mode of nativeThemeModes) {
      const palette = getNativePalette(brand, mode);
      assert.equal(Object.getPrototypeOf(palette), Object.prototype, `${brand}/${mode}`);
      assert.deepEqual(Object.keys(palette).sort(), referenceKeys, `${brand}/${mode} keys`);
      assert.equal(palette.dark, mode !== 'light', `${brand}/${mode} dark flag`);
      for (const [key, value] of Object.entries(palette)) {
        if (key === 'dark') continue;
        assert.match(value, COLOR, `${brand}/${mode}.${key} = ${value}`);
      }
    }
  }
});

test('palettes come straight from tokens.json brand and mode values', () => {
  for (const [name, entry] of Object.entries(raw.brands)) {
    const dark = { ...entry.light, ...entry.dark };
    for (const brand of [name, ...(entry.aliases ?? [])]) {
      assert.equal(getNativePalette(brand, 'light').primary, entry.light.primary);
      assert.equal(getNativePalette(brand, 'dark').primary, dark.primary);
      assert.equal(getNativePalette(brand, 'black').primary, dark.primary);
      assert.equal(getNativePalette(brand, 'black').canvas, raw.modes.black.canvas);
      assert.equal(getNativePalette(brand, 'dark').canvas, raw.modes.dark.canvas);
      assert.equal(getNativePalette(brand, 'light').canvas, raw.modes.light.canvas);
    }
  }
  // qadr is an alias of sifr and must stay identical.
  for (const mode of nativeThemeModes) {
    assert.deepEqual(getNativePalette('qadr', mode), getNativePalette('sifr', mode));
  }
});

test('getNativePalette defaults to light and rejects unknown brands or modes', () => {
  assert.equal(getNativePalette('sabr'), nativeTokens.palettes.sabr.light);
  assert.throws(() => getNativePalette('nope', 'light'), /Unknown brand "nope"/);
  assert.throws(() => getNativePalette('sabr', 'sepia'), /Unknown theme mode "sepia"/);
  assert.ok(isNativeBrandName('zewar'));
  assert.ok(!isNativeBrandName('toString'));
  assert.ok(!isNativeBrandName(42));
  assert.ok(isNativeThemeMode('black'));
  assert.ok(!isNativeThemeMode('Dark'));
});

test('scales are numbers in dp, ready for StyleSheet', () => {
  assert.deepEqual(space, { 1: 4, 2: 8, 3: 12, 4: 16, 5: 24, 6: 32, 7: 48, 8: 64 });
  assert.equal(TOUCH_TARGET, 48);
  assert.equal(radius.card, 16);
  for (const style of Object.values(type)) {
    assert.equal(typeof style.fontSize, 'number');
    assert.equal(typeof style.lineHeight, 'number');
    assert.ok(style.lineHeight >= style.fontSize);
  }
  assert.deepEqual(fontWeight, { regular: '400', medium: '500', semibold: '600', bold: '700' });
  assert.deepEqual(duration, { fast: 120, base: 220, slow: 320 });
  assert.equal(zIndex.modal, 400);
  assert.deepEqual(TABULAR, { fontVariant: ['tabular-nums'] });
});

test('easing curves are cubic-bezier control points from tokens.json', () => {
  for (const name of ['standard', 'enter', 'exit', 'emphasized']) {
    const css = raw.shared[`ease-${name}`];
    const points = css
      .replace(/^cubic-bezier\(|\)$/g, '')
      .split(',')
      .map(Number);
    assert.deepEqual(easing[name], points, name);
    assert.equal(easing[name].length, 4);
  }
});

test('shadows convert the web shadow scale into React Native shadow props', () => {
  for (const mode of nativeThemeModes) {
    let lastRadius = -1;
    let lastElevation = 0;
    for (const step of ['sm', 'md', 'lg', 'xl']) {
      const s = shadows[mode][step];
      assert.deepEqual(Object.keys(s).sort(), [
        'elevation',
        'shadowColor',
        'shadowOffset',
        'shadowOpacity',
        'shadowRadius',
      ]);
      assert.match(s.shadowColor, /^#[0-9A-F]{6}$/);
      assert.ok(s.shadowOpacity > 0 && s.shadowOpacity <= 1, `${mode}.${step} opacity`);
      assert.ok(s.shadowRadius > lastRadius, `${mode}.${step} radius grows`);
      assert.ok(s.elevation > lastElevation, `${mode}.${step} elevation grows`);
      assert.equal(typeof s.shadowOffset.width, 'number');
      assert.equal(typeof s.shadowOffset.height, 'number');
      assert.equal(s.elevation, Number.parseFloat(raw.shared[`elevation-${step}`]));
      lastRadius = s.shadowRadius;
      lastElevation = s.elevation;
    }
  }
  // 0 4px 12px -2px rgba(37, 28, 40, 0.10)
  assert.deepEqual(shadows.light.md, {
    shadowColor: '#251C28',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  });
  assert.equal(shadows.black.md.shadowColor, '#000000');
});

test('getNativeChartColors uses the dark series for dark and black', () => {
  assert.deepEqual(getNativeChartColors(), raw.charts.light);
  assert.deepEqual(getNativeChartColors('dark'), raw.charts.dark);
  assert.deepEqual(getNativeChartColors('black'), raw.charts.dark);
});

test('getNativeTheme bundles one brand and mode, and returns the same object each time', () => {
  for (const brand of nativeBrands) {
    for (const mode of nativeThemeModes) {
      const theme = getNativeTheme(brand, mode);
      assert.equal(theme, getNativeTheme(brand, mode), 'stable identity');
      assert.equal(theme.brand, brand);
      assert.equal(theme.mode, mode);
      assert.equal(theme.dark, mode !== 'light');
      assert.equal(theme.colors, getNativePalette(brand, mode));
      assert.equal(theme.shadows, shadows[mode]);
      assert.equal(theme.charts, getNativeChartColors(mode));
      assert.equal(theme.space, space);
      assert.equal(theme.touchTarget, TOUCH_TARGET);
    }
  }
  assert.equal(getNativeTheme('sabr'), getNativeTheme('sabr', 'light'));
  assert.throws(() => getNativeTheme('sabr', 'sepia'), /Unknown theme mode/);
  // Plain data only: survives a JSON round trip unchanged.
  const theme = getNativeTheme('sabr', 'black');
  assert.deepEqual(JSON.parse(JSON.stringify(theme)), theme);
});

test('nativeTokens is plain JSON data (no functions or class instances)', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(nativeTokens)), nativeTokens);
});

test('the .d.ts declares every runtime export, and the .ts source exports the same names', () => {
  for (const name of Object.keys(native)) {
    assert.match(
      nativeDts,
      new RegExp(`export declare (const|function) ${name}\\b`),
      `tokens.native.d.ts is missing ${name}`,
    );
    assert.match(
      nativeTs,
      new RegExp(`export (const|function) ${name}\\b`),
      `tokens.native.ts is missing ${name}`,
    );
  }
});

test('getNativeTheme takes an optional density that only changes the space scale', () => {
  assert.deepEqual(native.nativeDensities, Object.keys(raw.densities));
  const comfortable = getNativeTheme('sabr', 'light');
  assert.equal(comfortable.density, 'comfortable');
  assert.deepEqual(comfortable.space, space);
  assert.equal(getNativeTheme('sabr', 'light', 'comfortable'), comfortable);

  const compact = getNativeTheme('sabr', 'light', 'compact');
  assert.equal(compact.density, 'compact');
  assert.equal(compact.space[4], Number.parseFloat(raw.densities.compact['space-4']));
  assert.ok(compact.space[4] < comfortable.space[4]);
  assert.equal(compact.touchTarget, TOUCH_TARGET, 'touch targets never shrink on native');
  assert.equal(compact.colors, comfortable.colors);
  assert.equal(getNativeTheme('sabr', 'light', 'compact'), compact);
  assert.throws(() => getNativeTheme('sabr', 'light', 'tiny'), /Unknown density "tiny"/);
});
