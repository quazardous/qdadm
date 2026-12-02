/**
 * The raw faces of StructuredField (#5333): JSON or YAML, each behind the
 * entry of its optional peer.
 *
 * StructuredField imports no editor: importing `@quazardous/qdadm/editors/json`
 * registers the JSON face, `@quazardous/qdadm/editors/yaml` the YAML one. A
 * format asked for without its entry is said once, with the import to add.
 */
import { markRaw, type Component } from 'vue'

export type StructuredFormat = 'json' | 'yaml'

/**
 * A raw face is a component that edits the value as text:
 * - props: `modelValue` (the value), `height`, `options` (the format's own, e.g. JSON `mode`);
 *   the YAML face with a schema also gets `schema` and the secret options, and emits `reveal(path)` (#5656)
 * - emits: `update:modelValue` with each valid value, `invalid` with true / false
 *
 * `masksSecrets` (#5661): the face's text hides the secrets its schema marks by
 * itself, so StructuredField gives it the real value, not one it masked.
 */
export interface StructuredFaceOptions {
  masksSecrets?: boolean
}

const faces = new Map<StructuredFormat, Component>()
const faceOptions = new Map<StructuredFormat, StructuredFaceOptions>()
const warned = new Set<StructuredFormat>()

export function registerStructuredFace(format: StructuredFormat, component: Component, options: StructuredFaceOptions = {}): void {
  faces.set(format, markRaw(component))
  faceOptions.set(format, options)
}

/** The options a face was registered with */
export function structuredFaceOptions(format: StructuredFormat): StructuredFaceOptions {
  return faceOptions.get(format) ?? {}
}

export function getStructuredFace(format: StructuredFormat): Component | null {
  const face = faces.get(format)
  if (!face && !warned.has(format)) {
    warned.add(format)
    console.warn(
      `[qdadm] StructuredField: no ${format.toUpperCase()} face. Import '@quazardous/qdadm/editors/${format}' once in the app ` +
        `(it needs ${format === 'json' ? 'vanilla-jsoneditor' : '@quazardous/vanilla-yamleditor'}).`
    )
  }
  return face ?? null
}
