import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDtcgOutputs } from './dtcg.mjs';

const sourceUrl = new URL('../tokens.json', import.meta.url);
const distDir = fileURLToPath(new URL('../dist/', import.meta.url));

const raw = JSON.parse(readFileSync(sourceUrl, 'utf8'));
const {
  shared,
  transitions,
  densities = {},
  contrast = {},
  modes,
  charts,
  brands,
  deprecated = {},
} = raw;

const HEADER_CSS = '/* Generated from tokens.json. Run npm run generate after changes. */';
const HEADER_JS = '// Generated from tokens.json. Run npm run generate after changes.';

/** Resolve mode inheritance (e.g. black extends dark) */
function resolveMode(modeName) {
  const entry = modes[modeName];
  if (!entry) throw new Error(`Unknown mode: ${modeName}`);
  const { extends: parentName, ...own } = entry;
  if (!parentName) return own;
  return { ...resolveMode(parentName), ...own };
}

const resolvedModes = {
  light: resolveMode('light'),
  dark: resolveMode('dark'),
  black: resolveMode('black'),
};

/** Expand brand entries including aliases (e.g. qadr -> sifr) */
function buildBrandMap() {
  const map = {};
  for (const [name, entry] of Object.entries(brands)) {
    const light = { ...entry.light };
    const dark = { ...entry.light, ...entry.dark };
    const resolved = { status: entry.status, light, dark };
    map[name] = resolved;
    for (const alias of entry.aliases ?? []) {
      map[alias] = resolved;
    }
  }
  return map;
}

const resolvedBrands = buildBrandMap();

function parsePx(value) {
  return Number.parseFloat(String(value).replace(/(px|dp|ms)$/, ''));
}

/* -------------------------------------------------------------------------- */
/* 1. Generate tokens.css (inside @layer sl.tokens)                           */
/* -------------------------------------------------------------------------- */

function formatCssRule(selector, values, extraLines = [], indent = '  ') {
  const lines = extraLines.map((line) => `${indent}  ${line}`);
  for (const [key, value] of Object.entries(values)) {
    if (String(value).endsWith('dp')) continue; // Android-only
    if (key === 'shadow-color') continue; // React Native shadowColor helper
    if (deprecated[key]) {
      lines.push(`${indent}  /* @deprecated ${deprecated[key]} */`);
    }
    lines.push(`${indent}  --sl-${key}: ${value};`);
  }
  return `${indent}${selector} {\n${lines.join('\n')}\n${indent}}`;
}

/**
 * Dark mode without JavaScript. A document whose <html> has no data-theme
 * (for example before the app's script runs) or has data-theme="system"
 * follows prefers-color-scheme. An element counts as following the OS when it
 * has no data-theme of its own and no ancestor sets an explicit theme other
 * than "system". :where() keeps these selectors as weak as the explicit ones.
 * Neutral roles (primary = text, ...) are not repeated here: they are var()
 * references declared on the same element, so they pick up the dark values,
 * and repeating them would override a brand's light-only roles (icon-bg).
 */
function generateSystemDarkCss(chartVars) {
  const followsSystem = ':where(:not([data-theme]):not([data-theme]:not([data-theme="system"]) *))';
  const indent = '    ';
  const rules = [
    formatCssRule(
      `:root${followsSystem},\n${indent}[data-theme="system"]`,
      { ...resolvedModes.dark, ...chartVars(charts.dark) },
      ['color-scheme: dark;'],
      indent,
    ),
  ];
  for (const [name, entry] of Object.entries(brands)) {
    const names = [name, ...(entry.aliases ?? [])];
    const selector = names
      .flatMap((n) => [
        `[data-brand="${n}"]${followsSystem}`,
        `[data-brand="${n}"][data-theme="system"]`,
      ])
      .join(`,\n${indent}`);
    rules.push(formatCssRule(selector, entry.dark, [], indent));
  }
  // A branded element inside a nested data-theme="system" scope follows the OS
  // even when an outer ancestor forces a theme: @scope stops at the nearest
  // element with its own explicit theme, so that boundary still wins. Browsers
  // without @scope skip this block and keep the brand's light roles.
  const scoped = Object.entries(brands).map(([name, entry]) => {
    const names = [name, ...(entry.aliases ?? [])];
    const selector = names
      .map((n) => `[data-brand="${n}"]:where(:not([data-theme]))`)
      .join(`,\n${indent}  `);
    return formatCssRule(selector, entry.dark, [], `${indent}  `);
  });
  rules.push(
    [
      `${indent}@scope ([data-theme="system"]) to ([data-theme]:not([data-theme="system"])) {`,
      scoped.join('\n\n'),
      `${indent}}`,
    ].join('\n'),
  );
  return ['  @media (prefers-color-scheme: dark) {', rules.join('\n\n'), '  }'].join('\n');
}

const DENSITY_META_KEYS = new Set(['description', 'pointer-fine']);

/** Density values for one mode, without its description or pointer-only part. */
function densityValues(name) {
  const entry = densities[name] ?? {};
  return Object.fromEntries(Object.entries(entry).filter(([key]) => !DENSITY_META_KEYS.has(key)));
}

/**
 * data-density="compact" tightens the space scale for everything inside it, and
 * shrinks controls on fine pointers only. data-density="comfortable" is the
 * default scale, so it resets a comfortable area inside a compact one.
 */
function generateDensityCss() {
  const spaceKeys = Object.keys(shared).filter((key) => key.startsWith('space-'));
  const blocks = [];
  for (const name of Object.keys(densities)) {
    const base = Object.fromEntries(spaceKeys.map((key) => [key, shared[key]]));
    blocks.push(
      formatCssRule(`[data-density="${name}"]`, {
        ...base,
        'touch-target-web': shared['touch-target-web'],
        ...densityValues(name),
      }),
    );
  }
  const fine = Object.entries(densities).filter(([, entry]) => entry['pointer-fine']);
  if (fine.length > 0) {
    blocks.push(
      [
        '  @media (pointer: fine) {',
        fine
          .map(([name, entry]) =>
            formatCssRule(`[data-density="${name}"]`, entry['pointer-fine'], [], '    '),
          )
          .join('\n\n'),
        '  }',
      ].join('\n'),
    );
  }
  return blocks;
}

/** CSS value for a contrast role: a mix of two mode roles, or one of them. */
function contrastValue({ mix, with: other, amount }) {
  if (amount >= 1) return `var(--sl-${mix})`;
  const percent = Math.round(amount * 100);
  return `color-mix(in srgb, var(--sl-${mix}) ${percent}%, var(--sl-${other}))`;
}

/**
 * Higher contrast, forced by data-contrast="more" or taken from the OS with
 * prefers-contrast: more (data-contrast="standard" opts an area out). Values
 * are mixes of the current theme's roles, so they work in every theme; they
 * are declared again on each themed element so nested themes recompute them.
 */
function generateContrastCss() {
  const more = contrast.more;
  if (!more) return [];
  const values = Object.fromEntries(
    Object.entries(more)
      .filter(([key]) => key !== 'description')
      .map(([key, def]) => [key, contrastValue(def)]),
  );
  const optOut = ':where(:not([data-contrast="standard"], [data-contrast="standard"] *))';
  return [
    formatCssRule('[data-contrast="more"],\n  [data-contrast="more"] [data-theme]', values),
    [
      '  @media (prefers-contrast: more) {',
      formatCssRule(`:is(:root, [data-theme])${optOut}`, values, [], '    '),
      '  }',
    ].join('\n'),
  ];
}

/**
 * Windows High Contrast and other forced-colours modes. The browser already
 * swaps colours, borders and outlines for system colours; these roles make
 * focus, borders and dividers use them too where components read the tokens
 * directly (for example in color-mix or SVG strokes).
 */
function generateForcedColorsCss() {
  return [
    '  @media (forced-colors: active) {',
    formatCssRule(
      ':root,\n    [data-theme]',
      {
        'focus-ring': 'Highlight',
        'control-border': 'ButtonText',
        line: 'GrayText',
      },
      [],
      '    ',
    ),
    '  }',
  ].join('\n');
}

/** Print on white: every theme prints with light colours and no shadows. */
function generatePrintCss(chartVars) {
  const noShadows = Object.fromEntries(
    ['sm', 'md', 'lg', 'xl'].map((step) => [`shadow-${step}`, 'none']),
  );
  const rules = [
    formatCssRule(
      ':root,\n    [data-theme]',
      { ...resolvedModes.light, ...chartVars(charts.light), ...noShadows },
      ['color-scheme: light;'],
      '    ',
    ),
  ];
  for (const [name, entry] of Object.entries(brands)) {
    const selector = [name, ...(entry.aliases ?? [])]
      .flatMap((n) => [`[data-brand="${n}"]`, `[data-brand="${n}"][data-theme]`])
      .join(',\n    ');
    rules.push(formatCssRule(selector, entry.light, [], '    '));
  }
  return ['  @media print {', rules.join('\n\n'), '  }'].join('\n');
}

function generateCss() {
  const neutral = {
    primary: 'var(--sl-text)',
    'on-primary': 'var(--sl-canvas)',
    secondary: 'var(--sl-surface)',
    'on-secondary': 'var(--sl-text)',
    'icon-bg': 'var(--sl-text)',
    'on-icon': 'var(--sl-canvas)',
    'focus-ring': 'var(--sl-primary)',
  };

  // Categorical chart series as --sl-chart-1..8, selected per theme.
  const chartVars = (list) => Object.fromEntries(list.map((hex, i) => [`chart-${i + 1}`, hex]));

  const transitionEntries = Object.fromEntries(
    Object.entries(transitions).map(([k, v]) => [`transition-${k}`, v]),
  );

  const blocks = [
    formatCssRule(
      ':root',
      {
        ...shared,
        ...transitionEntries,
        ...resolvedModes.light,
        ...chartVars(charts.light),
        ...neutral,
      },
      ['color-scheme: light;'],
    ),
    // Explicit light mode so a scoped ThemeProvider (theme="light") inside a
    // dark or black document resets neutrals instead of inheriting them.
    formatCssRule(
      '[data-theme="light"]',
      {
        ...resolvedModes.light,
        ...chartVars(charts.light),
        ...neutral,
      },
      ['color-scheme: light;'],
    ),
    // data-theme="system" follows the OS. Light values here; the dark ones
    // come from the prefers-color-scheme block below, so it works without JS.
    formatCssRule(
      '[data-theme="system"]',
      {
        ...resolvedModes.light,
        ...chartVars(charts.light),
        ...neutral,
      },
      ['color-scheme: light;'],
    ),
    formatCssRule('[data-theme="dark"]', { ...resolvedModes.dark, ...chartVars(charts.dark) }, [
      'color-scheme: dark;',
    ]),
    formatCssRule(
      '[data-theme="black"]',
      {
        ...resolvedModes.dark,
        ...resolvedModes.black,
        ...chartVars(charts.dark),
      },
      ['color-scheme: dark;'],
    ),
  ];

  for (const [name, entry] of Object.entries(brands)) {
    const names = [name, ...(entry.aliases ?? [])];
    const lightSel = names.map((n) => `[data-brand="${n}"]`).join(',\n  ');
    const darkSel = names
      .flatMap((n) => [
        `[data-brand="${n}"][data-theme="dark"]`,
        `[data-brand="${n}"][data-theme="black"]`,
      ])
      .join(',\n  ');
    blocks.push(formatCssRule(lightSel, entry.light));
    blocks.push(formatCssRule(darkSel, entry.dark));
  }

  blocks.push(generateSystemDarkCss(chartVars));

  blocks.push(...generateDensityCss());
  blocks.push(generatePrintCss(chartVars));
  blocks.push(...generateContrastCss());
  blocks.push(generateForcedColorsCss());

  blocks.push(
    [
      '  @media (prefers-reduced-motion: reduce) {',
      '    :root {',
      '      --sl-duration-fast: 0.01ms;',
      '      --sl-duration-base: 0.01ms;',
      '      --sl-duration-slow: 0.01ms;',
      '    }',
      '  }',
    ].join('\n'),
  );

  blocks.push(['  .sl-tabular {', '    font-variant-numeric: tabular-nums;', '  }'].join('\n'));

  return [
    HEADER_CSS,
    '',
    '@layer sl.reset, sl.tokens, sl.components;',
    '',
    '@layer sl.tokens {',
    blocks.join('\n\n'),
    '}',
    '',
  ].join('\n');
}

/* -------------------------------------------------------------------------- */
/* 2. Generate tokens.ts / tokens.js / tokens.d.ts (Web & JS/Charts/Canvas)   */
/* -------------------------------------------------------------------------- */

/** Space scale (and web control size) per density, as numbers in px. */
function buildWebDensities() {
  const out = {};
  for (const name of Object.keys(densities)) {
    const values = { ...shared, ...densityValues(name) };
    out[name] = {
      space: Object.fromEntries(
        [1, 2, 3, 4, 5, 6, 7, 8].map((step) => [step, parsePx(values[`space-${step}`])]),
      ),
      touchTarget: {
        coarse: parsePx(values['touch-target-web']),
        fine: parsePx(
          densities[name]['pointer-fine']?.['touch-target-web'] ?? values['touch-target-web'],
        ),
      },
    };
  }
  return out;
}

function buildWebTokensObject() {
  const neutralLight = {
    'icon-bg': resolvedModes.light.text,
    'on-icon': resolvedModes.light.canvas,
    primary: resolvedModes.light.text,
    'on-primary': resolvedModes.light.canvas,
    secondary: resolvedModes.light.surface,
    'on-secondary': resolvedModes.light.text,
  };
  const neutralDark = {
    'icon-bg': resolvedModes.dark.text,
    'on-icon': resolvedModes.dark.canvas,
    primary: resolvedModes.dark.text,
    'on-primary': resolvedModes.dark.canvas,
    secondary: resolvedModes.dark.surface,
    'on-secondary': resolvedModes.dark.text,
  };

  const brandPalettes = {
    neutral: { status: 'active', light: neutralLight, dark: neutralDark },
    ...resolvedBrands,
  };

  return {
    version: raw.version,
    shared: {
      highlight: shared.highlight,
      amber: shared.amber,
      fontUi: shared['font-ui'],
      fontMono: shared['font-mono'],
      fontWeight: {
        regular: Number(shared['font-weight-regular']),
        medium: Number(shared['font-weight-medium']),
        semibold: Number(shared['font-weight-semibold']),
        bold: Number(shared['font-weight-bold']),
      },
      radius: {
        control: parsePx(shared['radius-control']),
        card: parsePx(shared['radius-card']),
        sheet: parsePx(shared['radius-sheet']),
        pill: parsePx(shared['radius-pill']),
      },
      space: {
        1: parsePx(shared['space-1']),
        2: parsePx(shared['space-2']),
        3: parsePx(shared['space-3']),
        4: parsePx(shared['space-4']),
        5: parsePx(shared['space-5']),
        6: parsePx(shared['space-6']),
        7: parsePx(shared['space-7']),
        8: parsePx(shared['space-8']),
      },
      type: {
        display: {
          size: parsePx(shared['type-display-size']),
          lineHeight: parsePx(shared['type-display-line']),
        },
        displayLg: {
          size: parsePx(shared['type-display-lg-size']),
          lineHeight: parsePx(shared['type-display-lg-line']),
        },
        displayXl: {
          size: parsePx(shared['type-display-xl-size']),
          lineHeight: parsePx(shared['type-display-xl-line']),
        },
        title: {
          size: parsePx(shared['type-title-size']),
          lineHeight: parsePx(shared['type-title-line']),
        },
        section: {
          size: parsePx(shared['type-section-size']),
          lineHeight: parsePx(shared['type-section-line']),
        },
        body: {
          size: parsePx(shared['type-body-size']),
          lineHeight: parsePx(shared['type-body-line']),
        },
        label: {
          size: parsePx(shared['type-label-size']),
          lineHeight: parsePx(shared['type-label-line']),
        },
        caption: {
          size: parsePx(shared['type-caption-size']),
          lineHeight: parsePx(shared['type-caption-line']),
        },
      },
      zIndex: {
        base: Number(shared['z-base']),
        sticky: Number(shared['z-sticky']),
        dropdown: Number(shared['z-dropdown']),
        overlay: Number(shared['z-overlay']),
        modal: Number(shared['z-modal']),
        popover: Number(shared['z-popover']),
        toast: Number(shared['z-toast']),
      },
      breakpoints: {
        phoneMax: parsePx(shared['bp-phone-max']),
        tablet: parsePx(shared['bp-tablet']),
        desktop: parsePx(shared['bp-desktop']),
      },
      motion: {
        duration: {
          fast: parsePx(shared['duration-fast']),
          base: parsePx(shared['duration-base']),
          slow: parsePx(shared['duration-slow']),
        },
        easing: {
          standard: shared['ease-standard'],
          enter: shared['ease-enter'],
          exit: shared['ease-exit'],
          emphasized: shared['ease-emphasized'],
        },
        transitions,
      },
      touchTarget: {
        web: parsePx(shared['touch-target-web']),
        android: parsePx(shared['touch-target-android']),
      },
    },
    densities: buildWebDensities(),
    modes: resolvedModes,
    brands: brandPalettes,
    charts,
  };
}

function generateWebTypes() {
  const brandKeys = ['neutral', ...Object.keys(resolvedBrands)];
  const brandUnion = brandKeys.map((b) => `'${b}'`).join(' | ');
  return `${HEADER_JS}

export type BrandName = ${brandUnion};
export type ThemeMode = 'light' | 'dark' | 'black';
export type WebThemeMode = 'light' | 'dark';
/** Spacing density, set with data-density on any element. */
export type Density = ${Object.keys(densities)
    .map((d) => `'${d}'`)
    .join(' | ')};
/** Contrast preference, set with data-contrast on any element. */
export type ContrastPreference = 'standard' | 'more';

export interface DensityScale {
  readonly space: {
    readonly 1: number;
    readonly 2: number;
    readonly 3: number;
    readonly 4: number;
    readonly 5: number;
    readonly 6: number;
    readonly 7: number;
    readonly 8: number;
  };
  /** Control size in px for touch (coarse) and mouse (fine) pointers. */
  readonly touchTarget: { readonly coarse: number; readonly fine: number };
}

export interface BrandColors {
  readonly 'icon-bg': string;
  /** Foreground for icons/glyphs drawn on icon-bg; stays legible in every theme. */
  readonly 'on-icon': string;
  readonly primary: string;
  readonly 'on-primary': string;
  readonly secondary: string;
  readonly 'on-secondary': string;
}

export interface BrandDefinition {
  readonly status: 'active' | 'reserved';
  readonly light: BrandColors;
  readonly dark: BrandColors;
}

export interface ModeColors {
  readonly canvas: string;
  readonly surface: string;
  readonly 'surface-raised': string;
  readonly sunken: string;
  readonly text: string;
  readonly muted: string;
  readonly faint: string;
  readonly line: string;
  readonly 'control-border': string;
  readonly scrim: string;
  readonly overlay: string;
  readonly 'success-bg': string;
  readonly 'success-fg': string;
  readonly 'success-solid': string;
  readonly 'on-success': string;
  readonly 'warning-bg': string;
  readonly 'warning-fg': string;
  readonly 'warning-solid': string;
  readonly 'on-warning': string;
  readonly 'danger-bg': string;
  readonly 'danger-fg': string;
  readonly 'danger-solid': string;
  readonly 'on-danger': string;
  readonly 'info-bg': string;
  readonly 'info-fg': string;
  readonly 'info-solid': string;
  readonly 'on-info': string;
  readonly 'on-status': string;
  readonly 'shadow-sm': string;
  readonly 'shadow-md': string;
  readonly 'shadow-lg': string;
  readonly 'shadow-xl': string;
  readonly 'shadow-color': string;
}

export interface ResolvedPalette extends ModeColors, BrandColors {
  readonly highlight: string;
  readonly 'focus-ring': string;
}

export interface Tokens {
  readonly version: number;
  readonly shared: {
    readonly highlight: string;
    /** @deprecated Use highlight instead. */
    readonly amber: string;
    readonly fontUi: string;
    readonly fontMono: string;
    readonly fontWeight: {
      readonly regular: number;
      readonly medium: number;
      readonly semibold: number;
      readonly bold: number;
    };
    readonly radius: {
      readonly control: number;
      readonly card: number;
      readonly sheet: number;
      readonly pill: number;
    };
    readonly space: {
      readonly 1: number;
      readonly 2: number;
      readonly 3: number;
      readonly 4: number;
      readonly 5: number;
      readonly 6: number;
      readonly 7: number;
      readonly 8: number;
    };
    readonly type: {
      readonly display: { readonly size: number; readonly lineHeight: number };
      readonly displayLg: { readonly size: number; readonly lineHeight: number };
      readonly displayXl: { readonly size: number; readonly lineHeight: number };
      readonly title: { readonly size: number; readonly lineHeight: number };
      readonly section: { readonly size: number; readonly lineHeight: number };
      readonly body: { readonly size: number; readonly lineHeight: number };
      readonly label: { readonly size: number; readonly lineHeight: number };
      readonly caption: { readonly size: number; readonly lineHeight: number };
    };
    readonly zIndex: {
      readonly base: number;
      readonly sticky: number;
      readonly dropdown: number;
      readonly overlay: number;
      readonly modal: number;
      readonly popover: number;
      readonly toast: number;
    };
    readonly breakpoints: {
      readonly phoneMax: number;
      readonly tablet: number;
      readonly desktop: number;
    };
    readonly motion: {
      readonly duration: {
        readonly fast: number;
        readonly base: number;
        readonly slow: number;
      };
      readonly easing: {
        readonly standard: string;
        readonly enter: string;
        readonly exit: string;
        readonly emphasized: string;
      };
      readonly transitions: {
        readonly colors: string;
        readonly transform: string;
        readonly opacity: string;
        readonly shadow: string;
      };
    };
    readonly touchTarget: {
      readonly web: number;
      readonly android: number;
    };
  };
  readonly densities: Record<Density, DensityScale>;
  readonly modes: Record<ThemeMode, ModeColors>;
  readonly brands: Record<BrandName, BrandDefinition>;
  readonly charts: {
    readonly light: readonly string[];
    readonly dark: readonly string[];
  };
}

export declare const tokens: Tokens;
export declare const chartColors: Tokens['charts'];
export declare const breakpoints: Tokens['shared']['breakpoints'];
export declare function getPalette(brand: BrandName, mode?: ThemeMode): ResolvedPalette;
`;
}

function generateWebJs(webTokens) {
  const json = JSON.stringify(webTokens, null, 2);
  return `${HEADER_JS}

export const tokens = ${json};

export const chartColors = tokens.charts;

export const breakpoints = tokens.shared.breakpoints;

export function getPalette(brand, mode = 'light') {
  const modeColors = tokens.modes[mode];
  const brandDef = tokens.brands[brand];
  const brandColors = mode === 'light' ? brandDef.light : brandDef.dark;
  return {
    ...modeColors,
    ...brandColors,
    highlight: tokens.shared.highlight,
    'focus-ring': brandColors.primary,
  };
}
`;
}

function generateWebTs(webTokens) {
  const json = JSON.stringify(webTokens, null, 2);
  const brandKeys = ['neutral', ...Object.keys(resolvedBrands)];
  const brandUnion = brandKeys.map((b) => `'${b}'`).join(' | ');
  return `${HEADER_JS}

export type BrandName = ${brandUnion};
export type ThemeMode = 'light' | 'dark' | 'black';
export type WebThemeMode = 'light' | 'dark';
export type Density = ${Object.keys(densities)
    .map((d) => `'${d}'`)
    .join(' | ')};
export type ContrastPreference = 'standard' | 'more';

export const tokens = ${json} as const;

export const chartColors = tokens.charts;

export const breakpoints = tokens.shared.breakpoints;

export function getPalette(brand: BrandName, mode: ThemeMode = 'light') {
  const modeColors = tokens.modes[mode];
  const brandDef = tokens.brands[brand];
  const brandColors = mode === 'light' ? brandDef.light : brandDef.dark;
  return {
    ...modeColors,
    ...brandColors,
    highlight: tokens.shared.highlight,
    'focus-ring': brandColors.primary,
  } as const;
}
`;
}

/* -------------------------------------------------------------------------- */
/* 3. Generate tokens.native.ts / .js / .d.ts (React Native / Sabr)           */
/* -------------------------------------------------------------------------- */

function buildNativePalette(brandColors, modeColors, isDark) {
  return {
    dark: isDark,
    // Canonical semantic roles
    canvas: modeColors.canvas,
    surface: modeColors.surface,
    surfaceRaised: modeColors['surface-raised'],
    sunken: modeColors.sunken,
    text: modeColors.text,
    muted: modeColors.muted,
    faint: modeColors.faint,
    line: modeColors.line,
    controlBorder: modeColors['control-border'],
    primary: brandColors.primary,
    onPrimary: brandColors['on-primary'],
    secondary: brandColors.secondary,
    onSecondary: brandColors['on-secondary'],
    iconBg: brandColors['icon-bg'],
    onIcon: brandColors['on-icon'],
    highlight: shared.highlight,
    amber: shared.amber,
    focusRing: brandColors.primary,
    scrim: modeColors.scrim,
    successBg: modeColors['success-bg'],
    successFg: modeColors['success-fg'],
    successSolid: modeColors['success-solid'],
    onSuccess: modeColors['on-success'],
    warningBg: modeColors['warning-bg'],
    warningFg: modeColors['warning-fg'],
    warningSolid: modeColors['warning-solid'],
    onWarning: modeColors['on-warning'],
    dangerBg: modeColors['danger-bg'],
    dangerFg: modeColors['danger-fg'],
    dangerSolid: modeColors['danger-solid'],
    onDanger: modeColors['on-danger'],
    infoBg: modeColors['info-bg'],
    infoFg: modeColors['info-fg'],
    infoSolid: modeColors['info-solid'],
    onInfo: modeColors['on-info'],
    onStatus: modeColors['on-status'],
    shadow: isDark ? modeColors['shadow-color'] : brandColors['icon-bg'],
    // Sabr Palette-compatible aliases so RN apps can adopt directly
    bg: modeColors.canvas,
    card: modeColors.surface,
    border: modeColors.line,
    primarySoft: brandColors.secondary,
    good: modeColors['success-fg'],
    goodSoft: modeColors['success-bg'],
    warn: modeColors['warning-fg'],
    warnSoft: modeColors['warning-bg'],
    bad: modeColors['danger-fg'],
    badSoft: modeColors['danger-bg'],
    info: modeColors['info-fg'],
    infoSoft: modeColors['info-bg'],
    tabBar: modeColors.surface,
  };
}

function parseBezier(value) {
  const match = /^cubic-bezier\(([^)]+)\)$/.exec(String(value).trim());
  if (!match) throw new Error(`Expected cubic-bezier(), got ${value}`);
  const points = match[1].split(',').map((n) => Number.parseFloat(n));
  if (points.length !== 4 || points.some(Number.isNaN)) {
    throw new Error(`Invalid cubic-bezier(): ${value}`);
  }
  return points;
}

function toHex(n) {
  return Math.round(n).toString(16).padStart(2, '0').toUpperCase();
}

/**
 * Convert the first layer of a CSS box-shadow ("0 4px 12px -2px rgba(...)") into
 * React Native shadow props. Spread is dropped (RN has none); blur becomes
 * shadowRadius at half its size, which is how RN renders a CSS blur radius.
 */
function parseNativeShadow(value, step) {
  const firstLayer = String(value)
    .split(/,(?![^(]*\))/)[0]
    .trim();
  const match =
    /^(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?\s+([\d.]+)(?:px)?(?:\s+-?[\d.]+(?:px)?)?\s+rgba\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)$/.exec(
      firstLayer,
    );
  if (!match) throw new Error(`Unsupported shadow for React Native: ${value}`);
  const [, x, y, blur, r, g, b, a] = match.map(Number);
  return {
    shadowColor: `#${toHex(r)}${toHex(g)}${toHex(b)}`,
    shadowOffset: { width: x, height: y },
    shadowOpacity: a,
    shadowRadius: blur / 2,
    // Android elevation for each shadow step comes from tokens.json (elevation-*).
    elevation: parsePx(shared[`elevation-${step}`]),
  };
}

function buildNativeShadows(modeColors) {
  const out = {};
  for (const step of ['sm', 'md', 'lg', 'xl']) {
    out[step] = parseNativeShadow(modeColors[`shadow-${step}`], step);
  }
  return out;
}

function buildNativeObject() {
  const neutralLight = {
    'icon-bg': resolvedModes.light.text,
    'on-icon': resolvedModes.light.canvas,
    primary: resolvedModes.light.text,
    'on-primary': resolvedModes.light.canvas,
    secondary: resolvedModes.light.surface,
    'on-secondary': resolvedModes.light.text,
  };
  const neutralDark = {
    'icon-bg': resolvedModes.dark.text,
    'on-icon': resolvedModes.dark.canvas,
    primary: resolvedModes.dark.text,
    'on-primary': resolvedModes.dark.canvas,
    secondary: resolvedModes.dark.surface,
    'on-secondary': resolvedModes.dark.text,
  };

  const allBrands = {
    neutral: { light: neutralLight, dark: neutralDark },
    ...resolvedBrands,
  };

  const palettes = {};
  for (const [brandName, def] of Object.entries(allBrands)) {
    palettes[brandName] = {
      light: buildNativePalette(def.light, resolvedModes.light, false),
      dark: buildNativePalette(def.dark, resolvedModes.dark, true),
      black: buildNativePalette(def.dark, resolvedModes.black, true),
    };
  }

  return {
    palettes,
    space: {
      1: parsePx(shared['space-1']),
      2: parsePx(shared['space-2']),
      3: parsePx(shared['space-3']),
      4: parsePx(shared['space-4']),
      5: parsePx(shared['space-5']),
      6: parsePx(shared['space-6']),
      7: parsePx(shared['space-7']),
      8: parsePx(shared['space-8']),
    },
    radius: {
      control: parsePx(shared['radius-control']),
      card: parsePx(shared['radius-card']),
      sheet: parsePx(shared['radius-sheet']),
      pill: parsePx(shared['radius-pill']),
      // Sabr-compatible semantic aliases
      button: parsePx(shared['radius-control']),
      input: parsePx(shared['radius-control']),
      chip: parsePx(shared['radius-control']),
      tile: parsePx(shared['radius-card']),
    },
    type: {
      display: {
        fontSize: parsePx(shared['type-display-size']),
        lineHeight: parsePx(shared['type-display-line']),
      },
      displayLg: {
        fontSize: parsePx(shared['type-display-lg-size']),
        lineHeight: parsePx(shared['type-display-lg-line']),
      },
      displayXl: {
        fontSize: parsePx(shared['type-display-xl-size']),
        lineHeight: parsePx(shared['type-display-xl-line']),
      },
      title: {
        fontSize: parsePx(shared['type-title-size']),
        lineHeight: parsePx(shared['type-title-line']),
      },
      section: {
        fontSize: parsePx(shared['type-section-size']),
        lineHeight: parsePx(shared['type-section-line']),
      },
      body: {
        fontSize: parsePx(shared['type-body-size']),
        lineHeight: parsePx(shared['type-body-line']),
      },
      label: {
        fontSize: parsePx(shared['type-label-size']),
        lineHeight: parsePx(shared['type-label-line']),
      },
      caption: {
        fontSize: parsePx(shared['type-caption-size']),
        lineHeight: parsePx(shared['type-caption-line']),
      },
    },
    fontWeight: {
      regular: shared['font-weight-regular'],
      medium: shared['font-weight-medium'],
      semibold: shared['font-weight-semibold'],
      bold: shared['font-weight-bold'],
    },
    touchTarget: parsePx(shared['touch-target-android']),
    // Space scale per density. Touch targets stay 48dp in every density.
    density: Object.fromEntries(
      Object.keys(densities).map((name) => {
        const values = { ...shared, ...densityValues(name) };
        return [
          name,
          Object.fromEntries(
            [1, 2, 3, 4, 5, 6, 7, 8].map((step) => [step, parsePx(values[`space-${step}`])]),
          ),
        ];
      }),
    ),
    duration: {
      fast: parsePx(shared['duration-fast']),
      base: parsePx(shared['duration-base']),
      slow: parsePx(shared['duration-slow']),
    },
    zIndex: {
      base: Number(shared['z-base']),
      sticky: Number(shared['z-sticky']),
      dropdown: Number(shared['z-dropdown']),
      overlay: Number(shared['z-overlay']),
      modal: Number(shared['z-modal']),
      popover: Number(shared['z-popover']),
      toast: Number(shared['z-toast']),
    },
    easing: {
      standard: parseBezier(shared['ease-standard']),
      enter: parseBezier(shared['ease-enter']),
      exit: parseBezier(shared['ease-exit']),
      emphasized: parseBezier(shared['ease-emphasized']),
    },
    shadows: {
      light: buildNativeShadows(resolvedModes.light),
      dark: buildNativeShadows(resolvedModes.dark),
      black: buildNativeShadows(resolvedModes.black),
    },
    charts,
  };
}

const NATIVE_THEME_MODES = ['light', 'dark', 'black'];

function nativeBrandKeys() {
  return ['neutral', ...Object.keys(resolvedBrands)];
}

function nativeBrandUnion() {
  return nativeBrandKeys()
    .map((b) => `'${b}'`)
    .join(' | ');
}

/**
 * Runtime helpers shared by tokens.native.js and tokens.native.ts. `ts` adds the
 * TypeScript annotations; the JavaScript output is the same code without them.
 */
function nativeRuntime(ts) {
  const t = (annotation) => (ts ? annotation : '');
  const brands = JSON.stringify(nativeBrandKeys());
  const modes = JSON.stringify(NATIVE_THEME_MODES);
  return `export const nativeBrands${t(': readonly NativeBrandName[]')} = ${brands};

export const nativeThemeModes${t(': readonly NativeThemeMode[]')} = ${modes};

export const nativeDensities${t(': readonly NativeDensity[]')} = ${JSON.stringify(Object.keys(densities))};

export const space = nativeTokens.space;

export const radius = nativeTokens.radius;

export const type = nativeTokens.type;

export const fontWeight = nativeTokens.fontWeight;

export const duration = nativeTokens.duration;

export const easing = nativeTokens.easing;

export const zIndex = nativeTokens.zIndex;

export const shadows = nativeTokens.shadows;

export const TOUCH_TARGET${t(': number')} = nativeTokens.touchTarget;

/** Spread into a Text style for aligned figures (money, doses, times). */
export const TABULAR${t(": { readonly fontVariant: ['tabular-nums'] }")} = { fontVariant: ['tabular-nums'] };

export function isNativeBrandName(value${t(': unknown')})${t(': value is NativeBrandName')} {
  return typeof value === 'string' && nativeBrands.includes(value${t(' as NativeBrandName')});
}

export function isNativeThemeMode(value${t(': unknown')})${t(': value is NativeThemeMode')} {
  return typeof value === 'string' && nativeThemeModes.includes(value${t(' as NativeThemeMode')});
}

function assertBrandAndMode(brand${t(': unknown')}, mode${t(': unknown')})${t(': void')} {
  if (!isNativeBrandName(brand)) {
    throw new Error(\`Unknown brand "\${String(brand)}". Expected one of: \${nativeBrands.join(', ')}.\`);
  }
  if (!isNativeThemeMode(mode)) {
    throw new Error(\`Unknown theme mode "\${String(mode)}". Expected one of: \${nativeThemeModes.join(', ')}.\`);
  }
}

export function getNativePalette(brand${t(': NativeBrandName')}, mode${t(': NativeThemeMode')} = 'light') {
  assertBrandAndMode(brand, mode);
  return nativeTokens.palettes[brand][mode];
}

/** Chart series colours for a theme mode (black uses the dark series). */
export function getNativeChartColors(mode${t(': NativeThemeMode')} = 'light') {
  assertBrandAndMode('neutral', mode);
  return mode === 'light' ? nativeTokens.charts.light : nativeTokens.charts.dark;
}

const themeCache = new Map${t('<string, ReturnType<typeof buildNativeTheme>>')}();

function buildNativeTheme(brand${t(': NativeBrandName')}, mode${t(': NativeThemeMode')}, density${t(': NativeDensity')}) {
  const colors = nativeTokens.palettes[brand][mode];
  return {
    brand,
    mode,
    density,
    dark: colors.dark,
    colors,
    space: density === 'comfortable' ? nativeTokens.space : nativeTokens.density[density],
    radius: nativeTokens.radius,
    type: nativeTokens.type,
    fontWeight: nativeTokens.fontWeight,
    touchTarget: nativeTokens.touchTarget,
    duration: nativeTokens.duration,
    easing: nativeTokens.easing,
    zIndex: nativeTokens.zIndex,
    shadows: nativeTokens.shadows[mode],
    charts: mode === 'light' ? nativeTokens.charts.light : nativeTokens.charts.dark,
  };
}

/**
 * Everything one brand needs in one theme mode, as a plain object. The same
 * object is returned for the same brand, mode and density, so it is safe as a
 * React context value or a memo key. Density only changes the space scale.
 */
export function getNativeTheme(
  brand${t(': NativeBrandName')},
  mode${t(': NativeThemeMode')} = 'light',
  density${t(': NativeDensity')} = 'comfortable',
) {
  assertBrandAndMode(brand, mode);
  if (!nativeDensities.includes(density)) {
    throw new Error(\`Unknown density "\${String(density)}". Expected one of: \${nativeDensities.join(', ')}.\`);
  }
  const key = \`\${brand}:\${mode}:\${density}\`;
  let theme = themeCache.get(key);
  if (!theme) {
    theme = buildNativeTheme(brand, mode, density);
    themeCache.set(key, theme);
  }
  return theme;
}
`;
}

function generateNativeDts() {
  return `${HEADER_JS}

export type NativeBrandName = ${nativeBrandUnion()};
export type NativeThemeMode = 'light' | 'dark' | 'black';
export type NativeDensity = ${Object.keys(densities)
    .map((d) => `'${d}'`)
    .join(' | ')};

export interface NativePalette {
  readonly dark: boolean;
  readonly canvas: string;
  readonly surface: string;
  readonly surfaceRaised: string;
  readonly sunken: string;
  readonly text: string;
  readonly muted: string;
  readonly faint: string;
  readonly line: string;
  readonly controlBorder: string;
  readonly primary: string;
  readonly onPrimary: string;
  readonly secondary: string;
  readonly onSecondary: string;
  readonly iconBg: string;
  readonly onIcon: string;
  readonly highlight: string;
  /** @deprecated Use highlight instead. */
  readonly amber: string;
  readonly focusRing: string;
  readonly scrim: string;
  readonly successBg: string;
  readonly successFg: string;
  readonly successSolid: string;
  readonly onSuccess: string;
  readonly warningBg: string;
  readonly warningFg: string;
  readonly warningSolid: string;
  readonly onWarning: string;
  readonly dangerBg: string;
  readonly dangerFg: string;
  readonly dangerSolid: string;
  readonly onDanger: string;
  readonly infoBg: string;
  readonly infoFg: string;
  readonly infoSolid: string;
  readonly onInfo: string;
  readonly onStatus: string;
  readonly shadow: string;
  // Sabr-compatible aliases
  readonly bg: string;
  readonly card: string;
  readonly border: string;
  readonly primarySoft: string;
  readonly good: string;
  readonly goodSoft: string;
  readonly warn: string;
  readonly warnSoft: string;
  readonly bad: string;
  readonly badSoft: string;
  readonly info: string;
  readonly infoSoft: string;
  readonly tabBar: string;
}

export interface NativeTypeStyle {
  readonly fontSize: number;
  readonly lineHeight: number;
}

/** A React Native shadow style: iOS shadow props plus Android elevation. */
export interface NativeShadow {
  readonly shadowColor: string;
  readonly shadowOffset: { readonly width: number; readonly height: number };
  readonly shadowOpacity: number;
  readonly shadowRadius: number;
  readonly elevation: number;
}

export interface NativeShadows {
  readonly sm: NativeShadow;
  readonly md: NativeShadow;
  readonly lg: NativeShadow;
  readonly xl: NativeShadow;
}

/** Cubic bezier control points, e.g. for Easing.bezier(...easing.standard). */
export type NativeBezier = readonly [number, number, number, number];

export interface NativeTokens {
  readonly palettes: Record<NativeBrandName, Record<NativeThemeMode, NativePalette>>;
  readonly space: {
    readonly 1: number;
    readonly 2: number;
    readonly 3: number;
    readonly 4: number;
    readonly 5: number;
    readonly 6: number;
    readonly 7: number;
    readonly 8: number;
  };
  readonly radius: {
    readonly control: number;
    readonly card: number;
    readonly sheet: number;
    readonly pill: number;
    readonly button: number;
    readonly input: number;
    readonly chip: number;
    readonly tile: number;
  };
  readonly type: {
    readonly display: NativeTypeStyle;
    readonly displayLg: NativeTypeStyle;
    readonly displayXl: NativeTypeStyle;
    readonly title: NativeTypeStyle;
    readonly section: NativeTypeStyle;
    readonly body: NativeTypeStyle;
    readonly label: NativeTypeStyle;
    readonly caption: NativeTypeStyle;
  };
  readonly fontWeight: {
    readonly regular: '400';
    readonly medium: '500';
    readonly semibold: '600';
    readonly bold: '700';
  };
  readonly touchTarget: number;
  /** Space scale per density (touch targets stay the same). */
  readonly density: Record<NativeDensity, NativeTokens['space']>;
  readonly duration: {
    readonly fast: number;
    readonly base: number;
    readonly slow: number;
  };
  readonly easing: {
    readonly standard: NativeBezier;
    readonly enter: NativeBezier;
    readonly exit: NativeBezier;
    readonly emphasized: NativeBezier;
  };
  readonly zIndex: {
    readonly base: number;
    readonly sticky: number;
    readonly dropdown: number;
    readonly overlay: number;
    readonly modal: number;
    readonly popover: number;
    readonly toast: number;
  };
  readonly shadows: Record<NativeThemeMode, NativeShadows>;
  readonly charts: {
    readonly light: readonly string[];
    readonly dark: readonly string[];
  };
}

/** Everything one brand needs in one theme mode. */
export interface NativeTheme {
  readonly brand: NativeBrandName;
  readonly mode: NativeThemeMode;
  readonly density: NativeDensity;
  readonly dark: boolean;
  readonly colors: NativePalette;
  readonly space: NativeTokens['space'];
  readonly radius: NativeTokens['radius'];
  readonly type: NativeTokens['type'];
  readonly fontWeight: NativeTokens['fontWeight'];
  readonly touchTarget: number;
  readonly duration: NativeTokens['duration'];
  readonly easing: NativeTokens['easing'];
  readonly zIndex: NativeTokens['zIndex'];
  readonly shadows: NativeShadows;
  readonly charts: readonly string[];
}

export declare const nativeTokens: NativeTokens;
export declare const nativeBrands: readonly NativeBrandName[];
export declare const nativeThemeModes: readonly NativeThemeMode[];
export declare const nativeDensities: readonly NativeDensity[];
export declare const space: NativeTokens['space'];
export declare const radius: NativeTokens['radius'];
export declare const type: NativeTokens['type'];
export declare const fontWeight: NativeTokens['fontWeight'];
export declare const duration: NativeTokens['duration'];
export declare const easing: NativeTokens['easing'];
export declare const zIndex: NativeTokens['zIndex'];
export declare const shadows: NativeTokens['shadows'];
export declare const TOUCH_TARGET: number;
export declare const TABULAR: { readonly fontVariant: ['tabular-nums'] };
export declare function isNativeBrandName(value: unknown): value is NativeBrandName;
export declare function isNativeThemeMode(value: unknown): value is NativeThemeMode;
export declare function getNativePalette(brand: NativeBrandName, mode?: NativeThemeMode): NativePalette;
export declare function getNativeChartColors(mode?: NativeThemeMode): readonly string[];
export declare function getNativeTheme(
  brand: NativeBrandName,
  mode?: NativeThemeMode,
  density?: NativeDensity,
): NativeTheme;
`;
}

function generateNativeJs(nativeObj) {
  const json = JSON.stringify(nativeObj, null, 2);
  return `${HEADER_JS}

export const nativeTokens = ${json};

${nativeRuntime(false)}`;
}

function generateNativeTs(nativeObj) {
  const json = JSON.stringify(nativeObj, null, 2);
  return `${HEADER_JS}

export type NativeBrandName = ${nativeBrandUnion()};
export type NativeThemeMode = 'light' | 'dark' | 'black';
export type NativeDensity = ${Object.keys(densities)
    .map((d) => `'${d}'`)
    .join(' | ')};

export const nativeTokens = ${json} as const;

${nativeRuntime(true)}`;
}

/* -------------------------------------------------------------------------- */
/* Write / Check                                                              */
/* -------------------------------------------------------------------------- */

const webTokens = buildWebTokensObject();
const nativeObj = buildNativeObject();

const outputs = [
  ['tokens.css', generateCss()],
  ['tokens.ts', generateWebTs(webTokens)],
  ['tokens.js', generateWebJs(webTokens)],
  ['tokens.d.ts', generateWebTypes()],
  ['tokens.native.ts', generateNativeTs(nativeObj)],
  ['tokens.native.js', generateNativeJs(nativeObj)],
  ['tokens.native.d.ts', generateNativeDts()],
  ...buildDtcgOutputs({ shared, deprecated, brands, charts }, resolvedModes),
];

const checkMode = process.argv.includes('--check');
let stale = false;

for (const [filename, content] of outputs) {
  const target = `${distDir}${filename}`;
  if (checkMode) {
    if (!existsSync(target) || readFileSync(target, 'utf8') !== content) {
      console.error(
        `Generated file is stale or missing: packages/tokens/dist/${filename}. Run npm run generate.`,
      );
      stale = true;
    }
  } else {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
}

if (stale) {
  process.exitCode = 1;
}
