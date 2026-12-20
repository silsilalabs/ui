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
- `@silsilalabs/tokens/native` — React Native tokens (`nativeTokens`, `space`, `radius`, `type`, `TOUCH_TARGET`, `getNativePalette(brand, mode)`) supporting `light`, `dark`, and `black` (OLED) modes.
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

## React Native usage

```ts
import { getNativePalette, radius, space, TOUCH_TARGET, type } from '@silsilalabs/tokens/native';

const palette = getNativePalette('sabr', 'black'); // 'light' | 'dark' | 'black'
```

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

## Editing tokens

Edit [`tokens.json`](tokens.json) only, then run from the repository root:

```sh
npm run generate
npm run check
```

Never edit generated files under `dist/`.

## Releases & provenance

Published to npm via passwordless GitHub Actions OIDC Trusted Publishing with npm provenance attestations from [`silsilalabs/ui`](https://github.com/silsilalabs/ui).
