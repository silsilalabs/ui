// Generated from tokens.json. Run npm run generate after changes.

export type BrandName = 'neutral' | 'sifr' | 'qadr' | 'zewar' | 'khabar' | 'sabr' | 'future-cobalt' | 'future-terracotta';
export type ThemeMode = 'light' | 'dark' | 'black';
export type WebThemeMode = 'light' | 'dark';
/** Spacing density, set with data-density on any element. */
export type Density = 'comfortable' | 'compact';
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
