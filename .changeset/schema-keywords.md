---
"@quazardous/qdadm": minor
---

The schema keywords harmonised with vanilla-yamleditor 0.9 (#5646): `x-suggestions` are the values offered while typing (a datalist, the input staying free) and `x-placeholder`, else `examples[0]`, the placeholder, in QdSchemaForm's text fields, the rule builder's parameters and the schema builder's key tables. `examples` still stand in as suggestions when a schema has no `x-suggestions`. A secret's help in QdSchemaForm is `x-placeholder`, else `description`.
