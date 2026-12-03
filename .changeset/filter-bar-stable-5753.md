---
"@quazardous/qdadm": patch
---

ListPage: the filter bar repaints a filter for its own changes only (#5753). A filter keeps its object (options included) while it does not change, the plain select filter is a component of its own (QdFilterSelect: its choice templates no longer make every select repaint at each render of the page), and a filter's class, width and empty options are the same from one render to the next. A filter's options arriving, or another filter's value, leave the other selects alone.
