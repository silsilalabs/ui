import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const sourceUrl = new URL('../tokens.json', import.meta.url);
const distDir = fileURLToPath(new URL('../dist/', import.meta.url));

const raw = JSON.parse(readFileSync(sourceUrl, 'utf8'));
const { shared, transitions, modes, charts, brands, deprecated = {} } = raw;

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

function generateCss() {
  const neutral = {
    primary: 'var(--sl-text)',
    'on-primary': 'var(--sl-canvas)',
    secondary: 'var(--sl-surface)',
    'on-secondary': 'var(--sl-text)',
    'icon-bg': 'var(--sl-text)',
    'focus-ring': 'var(--sl-primary)',
  };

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
        ...neutral,
      },
      ['color-scheme: light;'],
    ),
    formatCssRule('[data-theme="dark"]', resolvedModes.dark, ['color-scheme: dark;']),
    formatCssRule(
      '[data-theme="black"]',
      {
        ...resolvedModes.dark,
        ...resolvedModes.black,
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

function buildWebTokensObject() {
  const neutralLight = {
    'icon-bg': resolvedModes.light.text,
    primary: resolvedModes.light.text,
    'on-primary': resolvedModes.light.canvas,
    secondary: resolvedModes.light.surface,
    'on-secondary': resolvedModes.light.text,
  };
  const neutralDark = {
    'icon-bg': resolvedModes.dark.text,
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

export interface BrandColors {
  readonly 'icon-bg': string;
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

function buildNativeObject() {
  const neutralLight = {
    'icon-bg': resolvedModes.light.text,
    primary: resolvedModes.light.text,
    'on-primary': resolvedModes.light.canvas,
    secondary: resolvedModes.light.surface,
    'on-secondary': resolvedModes.light.text,
  };
  const neutralDark = {
    'icon-bg': resolvedModes.dark.text,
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
      toast: Number(shared['z-toast']),
    },
    charts,
  };
}

function generateNativeDts() {
  const brandKeys = ['neutral', ...Object.keys(resolvedBrands)];
  const brandUnion = brandKeys.map((b) => `'${b}'`).join(' | ');
  return `${HEADER_JS}

export type NativeBrandName = ${brandUnion};
export type NativeThemeMode = 'light' | 'dark' | 'black';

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
    readonly title: NativeTypeStyle;
    readonly section: NativeTypeStyle;
    readonly body: NativeTypeStyle;
    readonly label: NativeTypeStyle;
    readonly caption: NativeTypeStyle;
  };
  readonly fontWeight: {
    readonly regular: string;
    readonly medium: string;
    readonly semibold: string;
    readonly bold: string;
  };
  readonly touchTarget: number;
  readonly duration: {
    readonly fast: number;
    readonly base: number;
    readonly slow: number;
  };
  readonly zIndex: {
    readonly base: number;
    readonly sticky: number;
    readonly dropdown: number;
    readonly overlay: number;
    readonly modal: number;
    readonly toast: number;
  };
  readonly charts: {
    readonly light: readonly string[];
    readonly dark: readonly string[];
  };
}

export declare const nativeTokens: NativeTokens;
export declare const space: NativeTokens['space'];
export declare const radius: NativeTokens['radius'];
export declare const type: NativeTokens['type'];
export declare const TOUCH_TARGET: number;
export declare function getNativePalette(brand: NativeBrandName, mode?: NativeThemeMode): NativePalette;
`;
}

function generateNativeJs(nativeObj) {
  const json = JSON.stringify(nativeObj, null, 2);
  return `${HEADER_JS}

export const nativeTokens = ${json};

export const space = nativeTokens.space;

export const radius = nativeTokens.radius;

export const type = nativeTokens.type;

export const TOUCH_TARGET = nativeTokens.touchTarget;

export function getNativePalette(brand, mode = 'light') {
  return nativeTokens.palettes[brand][mode];
}
`;
}

function generateNativeTs(nativeObj) {
  const json = JSON.stringify(nativeObj, null, 2);
  const brandKeys = ['neutral', ...Object.keys(resolvedBrands)];
  const brandUnion = brandKeys.map((b) => `'${b}'`).join(' | ');
  return `${HEADER_JS}

export type NativeBrandName = ${brandUnion};
export type NativeThemeMode = 'light' | 'dark' | 'black';

export const nativeTokens = ${json} as const;

export const space = nativeTokens.space;

export const radius = nativeTokens.radius;

export const type = nativeTokens.type;

export const TOUCH_TARGET: number = nativeTokens.touchTarget;

export function getNativePalette(brand: NativeBrandName, mode: NativeThemeMode = 'light') {
  return nativeTokens.palettes[brand][mode];
}
`;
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
