---
"@quazardous/qdadm": minor
---

Lists draw a long page's rows in lots (#5757): a page of more than 30 rows draws its first 20 at once, and the rest follow on their own, a lot per frame, until all are drawn (no scroll or wait), so the first screen shows at once and the page answers between lots (100 rows took about 2 s to mount in one task). Only the drawing is cut: the selection, the header checkbox and `list.items` see the whole page; the table carries `data-rows-pending` while lots remain. `progressiveRows` sets the lot size (`false`: all at once), on the list, for the app (`features.lists.progressiveRows`), or through the `list:alter` / `<entity>:list:alter` hooks, which see it in their snapshot. `useProgressiveRows` draws any list of your own the same way.
