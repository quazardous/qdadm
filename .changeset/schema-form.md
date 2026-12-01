---
"@quazardous/qdadm": minor
---

A form drawn from a JSON Schema, QdSchemaForm, and StructuredField's face from it (#5645): given a `schema` and no default slot, StructuredField draws one field per property (switch, number, choice, typed text, text area, chips), nested objects as groups that fold, and secrets (`format: password`, `writeOnly`) as masked inputs that stay empty, blank meaning unchanged. In the raw face a secret is its mask only, and a mask left as it is keeps the secret. `secretMask` follows vanilla-yamleditor's contract ('full', 'api' for `sk_live_••••••••`, 'none', a function, or masks by path). With `canReveal` and `revealSecret`, an eye shows one secret, or `revealAll` all of them, in their field for 30 s, never in the value; `@reveal` gives the paths only. `original` marks the changed fields and `@changed` gives their paths; `problems` show under their field and in the raw face; `#field-<path>` and `#field-extra-<path>` slots replace a field or add under it.
