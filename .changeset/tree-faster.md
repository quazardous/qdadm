---
'@quazardous/qdadm': minor
---

The tree ListPage is faster on a few hundred rows (#5670): the search narrows the tree once the typing rests (the search's `debounce`), not at each key; the rows are cut on their path once per load, and each filter only prunes them; a narrowing or `expandWhen` opens the branches a level at a time while the rows shown stay under `tree.openLimit` (100 by default, `0` no limit), the user opening the rest. `draftListTree` and `withinOpenLimit` are exported. The demo's « Config keys » shows ~650 keys with `localStorage['qdadm-demo.confKeys.many'] = '1'`.
