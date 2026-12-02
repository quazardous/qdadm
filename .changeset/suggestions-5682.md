---
'@quazardous/qdadm': minor
---

Dynamic suggestions and text completion from vanilla-yamleditor 0.13.0 (#5682). `QdSchemaForm` and `StructuredField` take `suggest(source, { path, prefix, document })`: a text field with `x-suggest: "<source>"` asks it on focus and after a 200 ms pause, the answer offered after `x-suggestions` (else `examples`), each value once, merged as vanilla-yamleditor does; only the last answer counts, a failure keeps the schema's list. The YAML face, `VanillaYamlEditor` and `YamlConfigEditor` pass `suggest` to the editor for every view, and the latter two take `completion` (the text view completes keys and values from the schema, on by default with a schema). `mergeSuggestions` and the `FieldSuggest*` types are exported; `editors/yaml` re-exports `YamlSuggestFn`, `YamlSuggestion`, `YamlSuggestContext`. The `@quazardous/vanilla-yamleditor` peer is now `^0.13.0`.
