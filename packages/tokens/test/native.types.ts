// Type-level checks for the React Native tokens export, compiled by `npm run typecheck`.
import {
  TABULAR,
  easing,
  fontWeight,
  getNativePalette,
  getNativeTheme,
  isNativeBrandName,
  nativeBrands,
  shadows,
  type NativeBrandName,
  type NativePalette,
  type NativeTheme,
  type NativeThemeMode,
} from '@silsilalabs/tokens/native';

// Shapes React Native's StyleSheet accepts, kept local so the repo needs no RN types.
type FontWeight = '400' | '500' | '600' | '700' | 'normal' | 'bold';
interface TextStyleLike {
  fontWeight?: FontWeight;
  fontVariant?: ('tabular-nums' | 'small-caps')[];
}
interface ShadowStyleLike {
  shadowColor?: string;
  shadowOffset?: { width: number; height: number };
  shadowOpacity?: number;
  shadowRadius?: number;
  elevation?: number;
}

const heading: TextStyleLike = { fontWeight: fontWeight.semibold, ...TABULAR };
const card: ShadowStyleLike = { ...shadows.dark.md };
const bezier = (x1: number, y1: number, x2: number, y2: number) => [x1, y1, x2, y2];
bezier(...easing.standard);

const mode: NativeThemeMode = 'black';
const theme: NativeTheme = getNativeTheme('sabr', mode);
const palette: NativePalette = getNativePalette('qadr');
const brandFromStorage: unknown = 'zewar';
if (isNativeBrandName(brandFromStorage)) {
  const narrowed: NativeBrandName = brandFromStorage;
  void narrowed;
}
const firstBrand: NativeBrandName | undefined = nativeBrands[0];

// @ts-expect-error unknown brands are rejected at compile time
getNativePalette('acme');
// @ts-expect-error unknown modes are rejected at compile time
getNativeTheme('sabr', 'sepia');
// @ts-expect-error unknown densities are rejected at compile time
getNativeTheme('sabr', 'light', 'tiny');
const compactTheme: NativeTheme = getNativeTheme('sabr', 'dark', 'compact');
void compactTheme.space[4];

void [heading, card, theme.colors.primary, palette.bg, firstBrand];
