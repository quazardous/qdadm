---
'@quazardous/qdadm': minor
---

Decorations by path (#5671): `StructuredField`, `QdSchemaForm` and `VanillaYamlEditor` take `decorations` (`[{ path, icon, text, severity, tooltip, onClick }]`), the app's icons on fields: after the label in the form, and in the YAML face in every view of vanilla-yamleditor (tree, form, the text's gutter). Coloured by `--qd-deco-<severity>`, else qdadm's tones; they never touch the value. The `@quazardous/vanilla-yamleditor` peer is now `^0.12.0`. Types `FieldDecoration`, `FieldDecorationSeverity`, `YamlDecoration`.
