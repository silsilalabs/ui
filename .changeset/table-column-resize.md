---
'@silsilalabs/ui': minor
'@silsilalabs/messages': minor
---

Table: column resizing. Turn it on with `resizableColumns` (or `resizable` on one column) and set starting widths with each column's `width`, `minWidth` and `maxWidth`. People drag a header's edge or focus it and use the arrow keys (Shift for bigger steps, Home and End for the limits, flipped in right-to-left); double-click restores the starting width. `columnWidths` and `onColumnResize` let an app save widths. New message `table.resizeColumn` in English and Arabic.

Fix: a Table with `layout="table"` no longer disappears on screens narrower than 640px; only responsive tables switch to cards there.
