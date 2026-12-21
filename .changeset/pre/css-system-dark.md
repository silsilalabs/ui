---
'@silsilalabs/tokens': minor
'@silsilalabs/ui': minor
---

tokens.css now follows `prefers-color-scheme` without JavaScript. A page with no `data-theme` on `<html>` (for example before the app's script runs) or with `data-theme="system"` gets the dark neutrals, dark chart series and the brand's dark roles when the OS is dark. Explicit `light`, `dark` and `black` themes are unchanged.
