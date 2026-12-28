# @silsilalabs/tokens

## 1.0.0-beta.11

No changes in this release.

## 1.0.0-beta.10

No changes in this release.

## 1.0.0-beta.9

No changes in this release.

## 1.0.0-beta.8

No changes in this release.

## 1.0.0-beta.7

No changes in this release.

## 1.0.0-beta.6

### Minor Changes

- 2112979: Publish the tokens in the W3C Design Tokens (DTCG) format under `@silsilalabs/tokens/dtcg/`, generated from the same `tokens.json`: a core set, one set per theme and per brand, and `$themes.json` with `$metadata.json` so Penpot and Style Dictionary can load any brand and theme. Tests build each theme with Style Dictionary and compare it with `tokens.css`.

## 1.0.0-beta.5

### Patch Changes

- e5c49fd: Fix review findings on components added in beta.4:
  
  - ChoiceCardGroup, ChoiceCard, ColorInput, ToggleGroup and InlineCombobox now pass native props (`id`, `data-*`, events) to their root element.
  - CopyButton defaults to the full 44px size, and ColorInput's swatch button, ToggleGroup items and InlineCombobox's open button now meet the 44px touch target.
  - InlineCombobox shows `--sl-focus-ring` when its input has keyboard focus.
  - ColorInput starts from the theme's `--sl-primary` when no `value` or `defaultValue` is given, instead of a fixed colour.
  - CopyButton's "Copied" state lasts for the new `--sl-duration-feedback` token (2000ms) unless `resetAfter` is set.
  - Image renders when only `srcSet` is given.
  - ErrorBoundary no longer resets an error thrown in the same update that changed `resetKeys`.
  - CodeInput accepts pasted codes with spaces or dashes, and runs your `onFocus` and `onBlur` alongside its own.

## 1.0.0-beta.4

### Minor Changes

- 98af0ca: tokens.css now follows `prefers-color-scheme` without JavaScript. A page with no `data-theme` on `<html>` (for example before the app's script runs) or with `data-theme="system"` gets the dark neutrals, dark chart series and the brand's dark roles when the OS is dark. Explicit `light`, `dark` and `black` themes are unchanged.
- 0487c24: Density, contrast, forced colours and print. `data-density="compact"` (or `ThemeProvider density="compact"`) tightens spacing and shrinks controls to 36px on fine pointers only, so touch targets stay 44px. `data-contrast="more"` (or `ThemeProvider contrast="more"`, or the OS `prefers-contrast: more`) strengthens muted text, dividers and borders in every theme. Token roles map to system colours in forced-colours mode, and printing uses light colours with no shadows; `sl-no-print` and `sl-print-only` classes control what prints. React Native: `getNativeTheme(brand, mode, density?)` and `nativeDensities`. Existing defaults are unchanged.
- 42afb85: Add two larger display sizes for marketing pages: `type-display-lg` (48/56) and `type-display-xl` (64/72) tokens (also `type.displayLg` / `type.displayXl` in the JS and native tokens), and `Heading size="display-lg" | "display-xl"`. On phones each steps down one size, and Arabic headings keep normal letter spacing.

## 1.0.0-beta.3

### Patch Changes

- 6cab143: Accessibility fixes found by the new axe sweep (every story x brand x light/dark/black x English/Arabic):
  
  - tokens: emit an explicit `[data-theme="light"]` rule, so a light `ThemeProvider target="scoped"` inside a dark or black page gets light neutrals instead of inheriting dark ones (text was failing contrast).
  - `Accordion`, `EmptyState`, `ErrorState`: new optional `headingLevel` prop (default 3, unchanged) so titles fit the page outline.
  - `LoginForm`: new optional `headingLevel` prop (default 2, unchanged); use 1 on a standalone sign-in page.
  - `Table`: the row-actions column header now has visually hidden text instead of an empty cell with `aria-label`.
  - `AppShell`: the skip link is now a bare `<a>` with the hidden-until-focused classes, so it is recognised as a skip link.

## 1.0.0-beta.2

### Minor Changes

- 1b41e90: Add themed chart components: `LineChart`, `BarChart`, `DonutChart` and `Sparkline` (subpath `@silsilalabs/ui/chart`), driven by `--sl-*` tokens with legends, tooltips, keyboard exploration, screen-reader data tables and RTL mirroring. `tokens.css` now exposes the chart palette as `--sl-chart-1` … `--sl-chart-8` for light, dark and black themes.
- f472db5: React Native tokens: add `getNativeTheme(brand, mode)` (one plain object per brand and theme), `nativeBrands`, `nativeThemeModes`, type guards, `fontWeight`, `duration`, `easing` bezier points, `zIndex`, `shadows` converted to React Native shadow props with Android elevation, `getNativeChartColors(mode)` and `TABULAR`. Unknown brands or modes now throw a clear error. The `./native` export adds `react-native` and `default` conditions for Metro and Jest. Existing exports are unchanged.

### Patch Changes

- de396f1: New `on-icon` token (`--sl-on-icon`, `on-icon` in `getPalette`, `onIcon` in native palettes) pairs with `icon-bg` and stays legible in light, dark and black themes. AppIcon now colours icon children with it instead of `--sl-on-primary`, which turned dark in dark themes and made icons nearly disappear. Apps that worked around this (for example Khabar's `--khabar-icon-fg`) can drop the override.
- de396f1: Select, Combobox, DatePicker, ActionMenu and Popover now work inside an app's own native `<dialog>` opened with `showModal()`: their option lists and panels render inside the dialog instead of behind it, unclipped and clickable. Popovers also use a new `z-popover` layer (450), above modal dialogs and sheets and below toasts.

## 1.0.0-beta.1

### Patch Changes

- Switch package publishing to passwordless GitHub Actions OIDC Trusted Publishing with npm provenance and document release verification in package READMEs.

## 1.0.0-beta.0

### Major Changes

- 6b7ba24: Initial `1.0.0-beta` release of the shared Silsila Labs design system:
  
  - **`@silsilalabs/tokens`**: Extended semantic token catalogue (`tokens.json`) generating cascade-layered `tokens.css`, typed `tokens.ts`, and React Native `tokens.native.ts` (including Sabr's OLED `black` mode). Added brands for `sifr` (`qadr` alias), `zewar`, `khabar` (Cinema Claret), and `sabr`, all verified to WCAG 2.2 AA contrast thresholds.
  - **`@silsilalabs/messages`**: Zero-dependency English and Arabic system message catalogue with `{app}` / `{appFull}` interpolation, named parameters, and `Intl.PluralRules` support (including all 6 Arabic CLDR plural forms).
  - **`@silsilalabs/ui`**: Full React 19 component library built on React Aria Components with cascade-layered CSS (`@layer sl.reset, sl.tokens, sl.components;`), logical RTL properties, tree-shakeable per-component subpath exports, responsive phone/desktop patterns, and backward-compatible v0.3.0 token and logo exports.
  
  ### Migration notes from v0.3.0
  
  - Existing `@silsilalabs/ui/tokens.css`, `@silsilalabs/ui/tokens.json`, and `@silsilalabs/ui/logos/*.svg` exports remain backward compatible.
  - `--sl-amber` is deprecated in favour of `--sl-highlight` (both remain emitted in `tokens.css` during the `1.x` migration window).
  - Apps consuming the component library should import `@silsilalabs/ui/styles.css` once at entry, wrap the root tree in `<ThemeProvider>`, and remove legacy `sync:ui` CSS snapshots (`src/silsila-tokens.css`).
