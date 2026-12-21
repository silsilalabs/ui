// Generated from tokens.json. Run npm run generate after changes.

export type NativeBrandName = 'neutral' | 'sifr' | 'qadr' | 'zewar' | 'khabar' | 'sabr' | 'future-cobalt' | 'future-terracotta';
export type NativeThemeMode = 'light' | 'dark' | 'black';
export type NativeDensity = 'comfortable' | 'compact';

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
