---
'@silsilalabs/ui': minor
---

Apps can define their own brand. `defineBrand(name, { light, dark })` checks the name and colours, `ThemeProvider customBrand={brand}` applies it and adds its CSS, `brandCss(brand)` returns that CSS for apps that build it ahead of time, and `brandContrast(brand)` reports the contrast of each text-on-accent pair. All live in `@silsilalabs/ui/brand` and the package root. Also adds `CONTRIBUTING.md` with the contribution steps and the deprecation policy.
