---
"@quazardous/qdadm": minor
---

A set secret shows as a value, not a placeholder (#5657), in QdSchemaForm and the schema builder: a lock, its mask in monospace and « set », the eye beside it (the revealed value takes the mask's place), its help under it. « Replace » opens a masked, empty input (« New value (unchanged if empty) ») with « Cancel » to put the value back; a typed value reads « Will replace the current secret ». An empty secret stays the input, its help as placeholder.
