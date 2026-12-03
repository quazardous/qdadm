---
"@quazardous/qdadm": minor
---

vanilla-yamleditor ^0.14.0 (peer): on a syntax error the tree and the form keep their place, showing the last valid state read only under a banner with a **Go to the error** button, instead of sending the user back to the text. The banner's texts come from the catalogue (`core.yamlEditor.unparsable`, `syntaxErrorAt`, `goToError`, in English and French). Also from 0.14.0: an empty value in the tree can be seen and filled, and an added item gets the focus (#5709)
