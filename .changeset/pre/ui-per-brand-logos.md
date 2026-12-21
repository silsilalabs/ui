---
'@silsilalabs/ui': patch
---

AppIcon and Logo load each brand's logo files on demand, so an app only ships its own logo (other brands' SVGs are split into separate chunks that are never requested). While a logo loads, the element keeps its accessible name and reserves its space. New helpers `loadLogoAssets`, `registerLogoAssets` and `getLoadedLogoAssets`, plus `@silsilalabs/ui/logo-loader` and `@silsilalabs/ui/logo-assets/<brand>` subpaths for preloading or synchronous (SSR) use.
