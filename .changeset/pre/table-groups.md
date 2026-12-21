---
'@silsilalabs/ui': minor
---

Table supports grouped rows through a new `groups` prop (`{ id, label, summary?, rows }`): each group renders a header row (`<th scope="rowgroup">` in its own `<tbody>`, or a labelled card group on phone) followed by its rows. Selection and the empty state count rows across groups. `rows` is now optional. The row-actions column header now has visually hidden text instead of an empty cell with an aria-label.
