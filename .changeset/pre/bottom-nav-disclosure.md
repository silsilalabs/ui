---
'@silsilalabs/ui': minor
---

BottomNav items can expose a sheet's open state: set `expanded` (and `controls`, optional `hasPopup` and `triggerRef`) on an item such as "More" to render a button with `aria-expanded`, `aria-haspopup` and, while open, `aria-controls`. Sheet and Dialog accept an `id` to point `aria-controls` at.
