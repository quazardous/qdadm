---
"@quazardous/qdadm": patch
---

ListPage: the page's own columns (#columns) and the row actions column are each drawn once again (#5753, a regression in 2.95.1: the actions column came twice, in the header and in every row, when an ancestor of the list had a key). The page's columns are laid in the table's slot as they are, where PrimeVue finds them, and the table still repaints for its own inputs only.
