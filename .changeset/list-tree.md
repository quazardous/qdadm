---
"@quazardous/qdadm": minor
---

A list as a tree (#5639): `useListPage({ tree })` draws its rows as a tree that folds and unfolds, in a PrimeVue TreeTable, with the list's columns, filters and row actions. Rows are cut on their path (`path`, `separator`) or nested already (`children`); a segment no row stands for is a path node. Every row is read, with no paginator; a filter or a search keeps the matches and their ancestors and opens the branches down to them, the search running on the client, on the path too. « Expand all » / « Collapse all », `expandWhen`, the open nodes remembered in the session, and a badge counting the rows under a collapsed node. Groups (`groupWhen`, `groupField`): a node drawn as one row that does not unfold, its members on `node.members`, handed to the cells and to the row actions (`onClick(row, node)`), counted by the badge, `expandWhen`, the filters and the search. `buildListTree` builds the nodes outside a list.
