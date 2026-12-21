---
'@silsilalabs/tokens': patch
'@silsilalabs/ui': patch
---

Accessibility fixes found by the new axe sweep (every story x brand x light/dark/black x English/Arabic):

- tokens: emit an explicit `[data-theme="light"]` rule, so a light `ThemeProvider target="scoped"` inside a dark or black page gets light neutrals instead of inheriting dark ones (text was failing contrast).
- `Accordion`, `EmptyState`, `ErrorState`: new optional `headingLevel` prop (default 3, unchanged) so titles fit the page outline.
- `LoginForm`: new optional `headingLevel` prop (default 2, unchanged); use 1 on a standalone sign-in page.
- `Table`: the row-actions column header now has visually hidden text instead of an empty cell with `aria-label`.
- `AppShell`: the skip link is now a bare `<a>` with the hidden-until-focused classes, so it is recognised as a skip link.
