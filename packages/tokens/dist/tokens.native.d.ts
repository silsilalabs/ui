// Generated from tokens.json. Run npm run generate after changes.

export type NativeBrandName = 'neutral' | 'sifr' | 'qadr' | 'zewar' | 'khabar' | 'sabr' | 'future-cobalt' | 'future-terracotta';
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
