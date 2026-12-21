---
'@silsilalabs/tokens': patch
'@silsilalabs/ui': patch
---

New `on-icon` token (`--sl-on-icon`, `on-icon` in `getPalette`, `onIcon` in native palettes) pairs with `icon-bg` and stays legible in light, dark and black themes. AppIcon now colours icon children with it instead of `--sl-on-primary`, which turned dark in dark themes and made icons nearly disappear. Apps that worked around this (for example Khabar's `--khabar-icon-fg`) can drop the override.
