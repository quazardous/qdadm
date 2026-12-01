---
"@quazardous/qdadm": minor
---

StructuredField's YAML face with a schema (#5656): it gets the schema and the secret options (`secretMask`, `canReveal`, `revealSecret`, `revealSecrets`, `revealTimeout`) and offers the editor's text and tree by default (`rawOptions.modes` chooses the views). In the tree, a secret's eye reveals its value in its field, never into the value; `@reveal` gives its path, as from the structured face. The text keeps the masks, since the text is the value.
