---
"@quazardous/qdadm": minor
---

The YAML face of StructuredField runs on `@quazardous/vanilla-yamleditor` 0.11 (peer range `>=0.9.0 <0.12.0`). With a schema, the text gets the real value, and the editor hides the secrets itself: a lock and the mask, a value typed over one underlined, and the gutter's 👁 shows the value in a bubble, never in the text (`@reveal` with its path). On vanilla 0.9 the face keeps qdadm's masks. `registerStructuredFace(format, component, { masksSecrets: true })` declares a face that hides secrets itself; `structuredFaceOptions(format)` reads it back (#5661).
