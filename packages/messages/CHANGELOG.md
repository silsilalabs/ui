# @silsilalabs/messages

## 1.0.0-beta.3

No changes in this release.

## 1.0.0-beta.2

### Minor Changes

- de396f1: New `ButtonLink` (`@silsilalabs/ui/button-link`): a real `<a>` with Button's variants, sizes and icons. `external` opens a new tab safely and announces it with the new `a11y.opensInNewTab` message; `disabled` removes `href`, sets `aria-disabled` and leaves the tab order. `buttonVariants` is now exported.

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
