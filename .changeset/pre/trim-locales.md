---
'@silsilalabs/ui': minor
---

New build plugin `silsilaLocales()` at `@silsilalabs/ui/vite-plugin` (Vite or Rollup) that drops react-aria's translated strings for locales an app doesn't ship, keeping English and Arabic by default. In a small app with Select, DatePicker, Dialog and Sheet the initial JavaScript went from 178.1 kB to 159.5 kB gzip (583.7 to 523.2 kB raw).
