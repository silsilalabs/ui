# @silsilalabs/ui

## 1.0.0-beta.3

### Patch Changes

- 6cab143: Accessibility fixes found by the new axe sweep (every story x brand x light/dark/black x English/Arabic):
  
  - tokens: emit an explicit `[data-theme="light"]` rule, so a light `ThemeProvider target="scoped"` inside a dark or black page gets light neutrals instead of inheriting dark ones (text was failing contrast).
  - `Accordion`, `EmptyState`, `ErrorState`: new optional `headingLevel` prop (default 3, unchanged) so titles fit the page outline.
  - `LoginForm`: new optional `headingLevel` prop (default 2, unchanged); use 1 on a standalone sign-in page.
  - `Table`: the row-actions column header now has visually hidden text instead of an empty cell with `aria-label`.
  - `AppShell`: the skip link is now a bare `<a>` with the hidden-until-focused classes, so it is recognised as a skip link.
- 4ba4721: Khabar's Screen/Play mark is approved, so `Logo` and `AppIcon` now show it for `brand="khabar"` automatically, like the other brands. Apps no longer need `registerLogoAssets('khabar', khabarLogos)`.
- Updated dependencies [6cab143]
  - @silsilalabs/tokens@1.0.0-beta.3
  - @silsilalabs/messages@1.0.0-beta.3

## 1.0.0-beta.2

### Minor Changes

- 1b41e90: Add themed chart components: `LineChart`, `BarChart`, `DonutChart` and `Sparkline` (subpath `@silsilalabs/ui/chart`), driven by `--sl-*` tokens with legends, tooltips, keyboard exploration, screen-reader data tables and RTL mirroring. `tokens.css` now exposes the chart palette as `--sl-chart-1` … `--sl-chart-8` for light, dark and black themes.
- de396f1: Logo files for Sifr, Zewar and Khabar (mark, one-ink mark, light and dark lockups, editable source) join Silsila, Qadr and Sabr in `logos/` and the brand map, so `Logo` and `AppIcon` show the Zewar mark for `brand="zewar"`, and `brand="sifr"` now shows a Sifr wordmark instead of Qadr's. Khabar's mark is a proposal pending approval, so it is not picked automatically: opt in with `registerLogoAssets('khabar', khabarLogos)` from `@silsilalabs/ui/logo-assets/khabar`.
- de396f1: BottomNav items can expose a sheet's open state: set `expanded` (and `controls`, optional `hasPopup` and `triggerRef`) on an item such as "More" to render a button with `aria-expanded`, `aria-haspopup` and, while open, `aria-controls`. Sheet and Dialog accept an `id` to point `aria-controls` at.
- de396f1: New `ButtonLink` (`@silsilalabs/ui/button-link`): a real `<a>` with Button's variants, sizes and icons. `external` opens a new tab safely and announces it with the new `a11y.opensInNewTab` message; `disabled` removes `href`, sets `aria-disabled` and leaves the tab order. `buttonVariants` is now exported.
- de396f1: Table supports grouped rows through a new `groups` prop (`{ id, label, summary?, rows }`): each group renders a header row (`<th scope="rowgroup">` in its own `<tbody>`, or a labelled card group on phone) followed by its rows. Selection and the empty state count rows across groups. `rows` is now optional. The row-actions column header now has visually hidden text instead of an empty cell with an aria-label.

### Patch Changes

- de396f1: New `on-icon` token (`--sl-on-icon`, `on-icon` in `getPalette`, `onIcon` in native palettes) pairs with `icon-bg` and stays legible in light, dark and black themes. AppIcon now colours icon children with it instead of `--sl-on-primary`, which turned dark in dark themes and made icons nearly disappear. Apps that worked around this (for example Khabar's `--khabar-icon-fg`) can drop the override.
- de396f1: Select, Combobox, DatePicker, ActionMenu and Popover now work inside an app's own native `<dialog>` opened with `showModal()`: their option lists and panels render inside the dialog instead of behind it, unclipped and clickable. Popovers also use a new `z-popover` layer (450), above modal dialogs and sheets and below toasts.
- de396f1: AppIcon and Logo load each brand's logo files on demand, so an app only ships its own logo (other brands' SVGs are split into separate chunks that are never requested). While a logo loads, the element keeps its accessible name and reserves its space. New helpers `loadLogoAssets`, `registerLogoAssets` and `getLoadedLogoAssets`, plus `@silsilalabs/ui/logo-loader` and `@silsilalabs/ui/logo-assets/<brand>` subpaths for preloading or synchronous (SSR) use.
- Updated dependencies [de396f1]
- Updated dependencies [f472db5]
- Updated dependencies [de396f1]
- Updated dependencies [de396f1]
  - @silsilalabs/messages@1.0.0-beta.2
  - @silsilalabs/tokens@1.0.0-beta.2

## 1.0.0-beta.1

### Patch Changes

- Switch package publishing to passwordless GitHub Actions OIDC Trusted Publishing with npm provenance and document release verification in package READMEs.
- Updated dependencies
  - @silsilalabs/tokens@1.0.0-beta.1
  - @silsilalabs/messages@1.0.0-beta.1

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

### Patch Changes

- Updated dependencies [6b7ba24]
  - @silsilalabs/tokens@1.0.0-beta.0
  - @silsilalabs/messages@1.0.0-beta.0
