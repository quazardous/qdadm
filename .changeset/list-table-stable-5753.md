---
"@quazardous/qdadm": patch
---

ListPage: the table and its rows repaint for their own inputs only (#5753). A filter's options arriving, the filter values or the URL sync repaint the filter bar, not every row of the table. The page's slots are drawn inside the table without making its slots dynamic, the band slots are always given (their content conditional), the table's class is computed once, and the filtered rows keep the same array while they are the same rows.
