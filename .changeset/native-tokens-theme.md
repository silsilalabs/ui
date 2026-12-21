---
'@silsilalabs/tokens': minor
---

React Native tokens: add `getNativeTheme(brand, mode)` (one plain object per brand and theme), `nativeBrands`, `nativeThemeModes`, type guards, `fontWeight`, `duration`, `easing` bezier points, `zIndex`, `shadows` converted to React Native shadow props with Android elevation, `getNativeChartColors(mode)` and `TABULAR`. Unknown brands or modes now throw a clear error. The `./native` export adds `react-native` and `default` conditions for Metro and Jest. Existing exports are unchanged.
