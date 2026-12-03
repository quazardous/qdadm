---
"@quazardous/qdadm": patch
---

Row actions are native buttons drawn with the Button's classes (text, rounded, icon only, their severity), their tooltip kept (#5753): a list of 100 rows with 7 actions each no longer mounts 1,400 components for them, and a row mounts about four times faster. A Button restyled through `pt` or unstyled mode does not reach them.
