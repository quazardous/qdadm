---
"@quazardous/qdadm": minor
---

vanilla-yamleditor ^0.15.0 (peer): the tree's remove button (×) is visible at rest, next to its entry, no longer hidden and pushed to the far right. `VanillaYamlEditor` and `YamlConfigEditor` take `removeButton: 'after' | 'before'` (after the value, the default, or before the key). A required entry's key tells why it has no ×, from the catalogue (`core.yamlEditor.requiredEntry`, in English and French) (#5726)
