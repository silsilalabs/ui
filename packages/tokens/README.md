# `@silsilalabs/tokens`

Single source of truth for Silsila Labs design tokens: colours, typography, spacing, radius, elevation, z-index, breakpoints, motion, touch targets, and chart series.

## Install

```sh
npm install @silsilalabs/tokens
```

## Outputs

Generated from [`tokens.json`](tokens.json) via `npm run generate`:

- `@silsilalabs/tokens/tokens.css` — CSS custom properties (`--sl-*`) wrapped in `@layer sl.tokens` (with `@layer sl.reset, sl.tokens, sl.components;`), reduced-motion duration overrides, and `.sl-tabular`.
- `@silsilalabs/tokens` — Typed JS/TS module (`tokens`, `chartColors`, `breakpoints`, `getPalette(brand, mode)`).
- `@silsilalabs/tokens/native` — React Native tokens as plain, typed JS objects per brand and theme (`light`, `dark`, `black` OLED). See [React Native usage](#react-native-usage).
- `@silsilalabs/tokens/tokens.json` — Raw JSON schema.

## Web usage

Import once at your app entry point and set `data-brand` and `data-theme` on `<html>`:

```ts
import '@silsilalabs/tokens/tokens.css';
```

```html
<html lang="en" data-brand="sifr" data-theme="light">
```

Supported brands: `sifr` (alias `qadr`), `zewar`, `khabar`, `sabr`, and neutral monochrome (when `data-brand` is omitted). Reserved palettes: `future-cobalt`, `future-terracotta`.

Supported themes: `light` (default), `dark`, and `black` (OLED).

### Dark mode without JavaScript

`tokens.css` follows the operating system's `prefers-color-scheme` on its own, so a page is dark from the first paint, before any script runs:

- Leave `data-theme` off `<html>` (or set `data-theme="system"`) and the page uses light or dark to match the OS. `ThemeProvider` then sets the resolved theme once it runs.
- `data-theme="light"`, `"dark"` and `"black"` still force that theme. An element inside one of them does not follow the OS unless it sets `data-theme="system"` itself.
- `data-brand` works the same way: `<html data-brand="sabr">` with no `data-theme` gets Sabr's dark colours on a dark OS.

```html
<html lang="en" data-brand="sabr">
  <head>
    <meta name="color-scheme" content="light dark" />
  </head>
</html>
```

If an app defines its own tokens for dark mode (see [App-specific tokens](#app-specific-tokens)), give them the same treatment:

```css
[data-theme="dark"] {
  --sifr-income: #9fcf9a;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme]),
  [data-theme="system"] {
    --sifr-income: #9fcf9a;
  }
}
```

### Density, contrast, forced colours and print

- `data-density="compact"` tightens the space scale for dense desktop screens. Controls shrink to 36px only on fine pointers (`pointer: fine`), so touch targets stay 44px. `comfortable` is the default.
- `data-contrast="more"` strengthens muted text, dividers and control borders in every theme. Without the attribute the same values follow `prefers-contrast: more`; `data-contrast="standard"` ignores the OS setting.
- In Windows high contrast (`forced-colors: active`) token roles map to system colours.
- When printing, every theme prints in light colours with no shadows.

React Native: `getNativeTheme(brand, mode, density)` takes an optional density; `nativeDensities` lists them.

## React Native usage

The native export is generated from the same `tokens.json`, so a React Native app imports its colours and scales instead of copying them. Every value is a plain object with numbers in dp, ready for `StyleSheet.create`.

```ts
import { getNativeTheme } from '@silsilalabs/tokens/native';

const theme = getNativeTheme('sabr', 'black'); // brand x 'light' | 'dark' | 'black'

theme.colors.primary; // brand palette for that mode (NativePalette)
theme.space[4]; // 16
theme.type.body; // { fontSize: 16, lineHeight: 24 }
theme.shadows.md; // { shadowColor, shadowOffset, shadowOpacity, shadowRadius, elevation }
theme.charts; // chart series for the mode
```

`getNativeTheme` returns the same object for the same brand and mode, so it is safe as a React context value or a `useMemo` key. If you only need pieces, import them directly:

| Export | What it is |
| --- | --- |
| `getNativePalette(brand, mode)` | Colour roles for one brand and mode, including Sabr-compatible aliases (`bg`, `card`, `good`, `goodSoft`, ...) |
| `nativeTokens.palettes[brand][mode]` | The same palettes as one nested object |
| `nativeBrands`, `nativeThemeModes` | Every brand (with the `qadr` alias and `neutral`) and every mode, for pickers or loops |
| `isNativeBrandName(v)`, `isNativeThemeMode(v)` | Type guards for values read from storage |
| `space`, `radius`, `type`, `fontWeight`, `TOUCH_TARGET` | Layout and type scales (48dp touch target) |
| `duration`, `easing` | Motion in ms, and bezier points for `Easing.bezier(...easing.standard)` |
| `shadows[mode].sm/md/lg/xl` | iOS shadow props plus Android `elevation`, converted from the web shadow scale |
| `zIndex` | Layer order |
| `getNativeChartColors(mode)` | Chart series (`black` uses the dark series) |
| `TABULAR` | `{ fontVariant: ['tabular-nums'] }` for money, doses and times |

Types: `NativeBrandName`, `NativeThemeMode`, `NativePalette`, `NativeTheme`, `NativeShadow`, `NativeTokens`. Unknown brands or modes fail to compile, and throw a clear error at runtime.

Font families are not included: React Native needs the loaded font's name (for example `Inter_600SemiBold` from Expo Google Fonts), which depends on how each app loads Inter.

## App-specific tokens

Apps may define their own domain-specific tokens in an app-owned theme stylesheet using an app namespace (for example `--sifr-*` or `--zw-*`), built on library roles whenever possible. Because library tokens live in `@layer sl.tokens`, unlayered app rules override or extend them cleanly without `!important`.

```css
/* Example: Sifr domain tokens */
:root {
  --sifr-income: #427653;
  --sifr-expense: #9e493e;
  --sifr-transfer: var(--sl-info-fg);
}

[data-theme="dark"] {
  --sifr-income: #9fcf9a;
  --sifr-expense: #f0a597;
}
```

```css
/* Example: Zewar domain tokens built on shared roles */
:root {
  --zw-gain: var(--sl-success-fg);
  --zw-loss: var(--sl-danger-fg);
  --zw-gold: var(--sl-highlight);
}
```

Rules:
- Never hard-code hex values inside components.
- Reserve `--sl-faint` and `--sl-line` for disabled or decorative elements; use `--sl-text` and `--sl-muted` for readable copy (verified ≥ 4.5:1 AA).
- Use `--sl-highlight` instead of the deprecated `--sl-amber`.

## Design tokens (DTCG), Style Dictionary and Penpot

`npm run generate` also writes the tokens in the W3C Design Tokens (DTCG) format to `dist/dtcg/`, from the same `tokens.json`:

| File | Holds |
| --- | --- |
| `core.json` | Spacing, radii, fonts, type sizes, z-index, breakpoints, durations, easings, touch targets |
| `mode/light.json`, `mode/dark.json`, `mode/black.json` | Colour roles and chart colours for each theme |
| `brand/neutral.json` | The neutral brand's accents, as aliases of each theme's text and surfaces |
| `brand/<name>/light.json`, `brand/<name>/dark.json` | Each brand's accents (dark is also used for black) |
| `$themes.json`, `$metadata.json` | Which sets make up each brand and theme, and their order |

- **Penpot:** in Penpot's Tokens panel, import the `dist/dtcg` folder (or a zip of it). Each brand and theme appears as a theme, such as "sifr dark", so the Penpot kit and the code use the same values.
- **Style Dictionary (v4 and later):** point `source` at the sets for one theme and set `usesDtcg: true`. For example, Sabr dark is `core.json`, `mode/dark.json` and `brand/sabr/dark.json`. The tests build every theme this way and compare the values with `tokens.css`.
- **Other tools:** the files are also published, as `@silsilalabs/tokens/dtcg/core.json` and so on.

Shadows stay in CSS and React Native only, because each is several layers rather than one value. Android `dp` values are left out.

## Editing tokens

Edit [`tokens.json`](tokens.json) only, then run from the repository root:

```sh
npm run generate
npm run check
```

Never edit generated files under `dist/`.

## Releases & provenance

Published to npm via passwordless GitHub Actions OIDC Trusted Publishing with npm provenance attestations from [`silsilalabs/ui`](https://github.com/silsilalabs/ui).
