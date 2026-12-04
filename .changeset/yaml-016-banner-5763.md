---
"@quazardous/qdadm": patch
---

StructuredField and the YAML editors on vanilla-yamleditor 0.16 (#5763): a key half typed is no longer shouted. The raw face's red banner ("Invalid YAML: fix it before switching views") shows only when a switch to the structured face is refused, and goes once the text parses; the guard itself is unchanged, and the toggle no longer shows the structured face chosen after a refused switch (its next click did nothing). The editor's own checks of a schema (`propertyNames`, read from 0.16, among them) speak the app's language through the catalogue (`core.yamlEditor.schema.*`).
