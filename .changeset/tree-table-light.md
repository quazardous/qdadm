---
'@quazardous/qdadm': minor
---

The tree ListPage draws its own light table in place of PrimeVue's TreeTable (#5672): no component per cell, plain text cells as text, the row actions as plain buttons (their tooltip a `title`); « Expand all » on ~850 rows goes from seconds to about 0.6 s. The toggle is a button (`core.list.expand` / `collapse`), rows carry `aria-level`, sortable headers cycle ascending, descending, unsorted. A node cut on its path shows its segment only (no longer its whole value beside it). `tableProps` no longer apply to a tree (a dev warning says so).
