---
"@quazardous/qdadm": minor
---

Secrets in YamlConfigEditor, on vanilla-yamleditor 0.9 (#5649). The optional peer `@quazardous/vanilla-yamleditor` is now `^0.9.0`: an app on 0.8 upgrades it along with qdadm. The schema's secrets (`format: password`, `writeOnly`) and `secretPaths` are masked in the review, conflict and history diffs (`maskSecrets`: `••••••`, `•••••• (changed)`); only the display is masked, so what is saved or restored stays the real text. `secretMask`, `canReveal`, `revealSecret` and `revealTimeout` go to VanillaYamlEditor and to the builder, and `@reveal` gives the path, never the value. The builder draws a secret property as a masked, empty field with the same input as QdSchemaForm (QdSecretInput), revealed on the app's terms. The editor's secret labels are in the catalogue (`core.yamlEditor.secret*`).
