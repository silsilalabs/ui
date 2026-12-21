---
'@silsilalabs/tokens': minor
'@silsilalabs/ui': minor
---

Density, contrast, forced colours and print. `data-density="compact"` (or `ThemeProvider density="compact"`) tightens spacing and shrinks controls to 36px on fine pointers only, so touch targets stay 44px. `data-contrast="more"` (or `ThemeProvider contrast="more"`, or the OS `prefers-contrast: more`) strengthens muted text, dividers and borders in every theme. Token roles map to system colours in forced-colours mode, and printing uses light colours with no shadows; `sl-no-print` and `sl-print-only` classes control what prints. React Native: `getNativeTheme(brand, mode, density?)` and `nativeDensities`. Existing defaults are unchanged.
