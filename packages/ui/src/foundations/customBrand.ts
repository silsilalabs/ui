/**
 * Define a brand of your own, beside the built-in ones (sifr, zewar, khabar, sabr).
 *
 * A brand only sets the accent roles. Surfaces, text, status colours, spacing and
 * motion come from the shared tokens, so every component works unchanged.
 *
 * ```ts
 * const tawfir = defineBrand('tawfir', {
 *   light: { primary: '#1F5C4A', onPrimary: '#FDF8F0', secondary: '#DCEFE8', onSecondary: '#173F33' },
 *   dark: { primary: '#8FD6BF', onPrimary: '#0B2A22', secondary: '#1D3B33', onSecondary: '#D6F3EA' },
 * });
 * <ThemeProvider customBrand={tawfir}>…</ThemeProvider>
 * ```
 */

export interface BrandRoles {
  /** Main accent: primary buttons, selected states, links. */
  readonly primary: string;
  /** Text and icons on `primary`. */
  readonly onPrimary: string;
  /** Soft accent: selected rows, chips, secondary buttons. */
  readonly secondary: string;
  /** Text and icons on `secondary`. */
  readonly onSecondary: string;
  /** App icon background. Defaults to `primary`. */
  readonly iconBg?: string;
  /** Glyph colour on the app icon. Defaults to `onPrimary`. */
  readonly onIcon?: string;
}

export interface CustomBrand {
  /** Value of `data-brand`, in lower case letters, digits and hyphens. */
  readonly name: string;
  readonly light: BrandRoles;
  /** Used for the dark and black themes. */
  readonly dark: BrandRoles;
  /** The brand's CSS, as `brandCss` returns it. */
  readonly css: string;
}

const BUILT_IN = new Set([
  'neutral',
  'sifr',
  'qadr',
  'zewar',
  'khabar',
  'sabr',
  'future-cobalt',
  'future-terracotta',
]);
const NAME = /^[a-z][a-z0-9-]*$/;
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

const ROLE_VARS: ReadonlyArray<readonly [keyof BrandRoles, string]> = [
  ['iconBg', '--sl-icon-bg'],
  ['onIcon', '--sl-on-icon'],
  ['primary', '--sl-primary'],
  ['onPrimary', '--sl-on-primary'],
  ['secondary', '--sl-secondary'],
  ['onSecondary', '--sl-on-secondary'],
];

function checkRoles(name: string, mode: string, roles: BrandRoles) {
  for (const [key] of ROLE_VARS) {
    const value = roles[key];
    if (value === undefined && (key === 'iconBg' || key === 'onIcon')) continue;
    if (typeof value !== 'string' || !HEX.test(value)) {
      throw new Error(
        `defineBrand("${name}"): ${mode}.${key} must be a hex colour such as #1F5C4A.`,
      );
    }
  }
}

/** Checks a brand's name and colours, and returns it ready for `ThemeProvider` or `brandCss`. */
export function defineBrand(
  name: string,
  roles: { readonly light: BrandRoles; readonly dark: BrandRoles },
): CustomBrand {
  if (!NAME.test(name)) {
    throw new Error(
      `defineBrand: "${name}" is not a valid name. Use lower case letters, digits and hyphens.`,
    );
  }
  if (BUILT_IN.has(name)) {
    throw new Error(`defineBrand: "${name}" is a built-in brand. Pick another name.`);
  }
  checkRoles(name, 'light', roles.light);
  checkRoles(name, 'dark', roles.dark);
  const brand = { name, light: roles.light, dark: roles.dark };
  return { ...brand, css: brandCss(brand) };
}

function declarations(roles: BrandRoles, indent: string, withIcon: boolean): string {
  const filled: BrandRoles = {
    ...roles,
    iconBg: roles.iconBg ?? roles.primary,
    onIcon: roles.onIcon ?? roles.onPrimary,
  };
  return ROLE_VARS.filter(([key]) => withIcon || (key !== 'iconBg' && key !== 'onIcon'))
    .map(([key, variable]) => `${indent}${variable}: ${filled[key]};`)
    .join('\n');
}

/**
 * The CSS for a brand, in the same `sl.tokens` layer and with the same light, dark,
 * black, follow-the-system and print rules as the built-in brands. Load it after
 * `@silsilalabs/ui/tokens.css`, or let `ThemeProvider customBrand` add it for you.
 */
export function brandCss(brand: Pick<CustomBrand, 'name' | 'light' | 'dark'>): string {
  const b = `[data-brand="${brand.name}"]`;
  const followsSystem = ':where(:not([data-theme]):not([data-theme]:not([data-theme="system"]) *))';
  return [
    '@layer sl.tokens {',
    `  ${b} {`,
    declarations(brand.light, '    ', true),
    '  }',
    '',
    `  ${b}[data-theme="dark"],`,
    `  ${b}[data-theme="black"] {`,
    declarations(brand.dark, '    ', false),
    '  }',
    '',
    '  @media (prefers-color-scheme: dark) {',
    `    ${b}${followsSystem},`,
    `    ${b}[data-theme="system"] {`,
    declarations(brand.dark, '      ', false),
    '    }',
    '  }',
    '',
    '  @media print {',
    `    ${b},`,
    `    ${b}[data-theme] {`,
    declarations(brand.light, '      ', true),
    '    }',
    '  }',
    '}',
  ].join('\n');
}

const channel = (value: number) => {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex: string) => {
  const full = hex.length === 4 ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}` : hex;
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(full.slice(start, start + 2), 16));
  return 0.2126 * channel(r ?? 0) + 0.7152 * channel(g ?? 0) + 0.0722 * channel(b ?? 0);
};

/** WCAG contrast ratio between two hex colours, from 1 to 21. */
export function contrastRatio(foreground: string, background: string): number {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((x, y) => y - x);
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

export interface BrandContrastResult {
  readonly mode: 'light' | 'dark';
  readonly pair: 'onPrimary/primary' | 'onSecondary/secondary' | 'onIcon/iconBg';
  readonly ratio: number;
  /** At least 4.5:1, the WCAG AA level for body text. */
  readonly passes: boolean;
}

/** Contrast of each text-on-accent pair, so a test can fail on a brand that is hard to read. */
export function brandContrast(brand: CustomBrand): BrandContrastResult[] {
  const results: BrandContrastResult[] = [];
  for (const mode of ['light', 'dark'] as const) {
    const roles = brand[mode];
    const pairs: Array<[BrandContrastResult['pair'], string, string]> = [
      ['onPrimary/primary', roles.onPrimary, roles.primary],
      ['onSecondary/secondary', roles.onSecondary, roles.secondary],
    ];
    if (mode === 'light') {
      pairs.push(['onIcon/iconBg', roles.onIcon ?? roles.onPrimary, roles.iconBg ?? roles.primary]);
    }
    for (const [pair, foreground, background] of pairs) {
      const ratio = Math.round(contrastRatio(foreground, background) * 100) / 100;
      results.push({ mode, pair, ratio, passes: ratio >= 4.5 });
    }
  }
  return results;
}
