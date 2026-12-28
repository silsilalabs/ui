---
'@silsilalabs/ui': minor
---

Table: `virtualRows` draws only the rows in view, so tables with thousands of rows scroll smoothly. The table scrolls inside its own box (`height`, `32rem` by default) with the header kept on top, every row is `rowHeight` tall (52px by default, so keep each cell to one line) and `overscan` rows (8 by default) are drawn above and below the visible ones. It works with grouped rows, selection (select-all and Shift ranges still cover every row), sorting, row actions and resizable columns, and screen readers still hear the full row count and each row's position. On phones, where cards vary in height, the cards are added in batches of 50 as people scroll towards the end. Tables without `virtualRows` are unchanged.
