<script setup lang="ts">
/**
 * The YAML face of StructuredField (#5333), on VanillaYamlEditor.
 * Registered by '@quazardous/qdadm/editors/yaml'.
 *
 * The value is written as YAML when it changes from outside, and read back
 * from each valid text: comments typed in the text do not survive a trip
 * through the structured face, which knows only the value.
 *
 * With a schema (#5656): the text and the tree by default (`options.modes`
 * chooses), and the secret options passed to the editor. A secret's eye asks
 * `revealSecret` and shows the value in its field (the tree) or in a bubble
 * under its line (the text), never in the text. The text hides the secrets
 * itself, so this face gets the real value (#5661).
 *
 * `decorations` (#5671): the app's icons by path, in every view of the editor.
 * `suggest` (#5682): the app's values for `x-suggest` fields, in every view.
 */
import { computed, ref, watch } from 'vue'
import { parseYaml, type JsonSchema, type YamlDecoration, type YamlEditorMode, type YamlPath, type YamlSecretMaskOption, type YamlSuggestFn } from '@quazardous/vanilla-yamleditor'
import VanillaYamlEditor from '../yaml/VanillaYamlEditor.vue'
import { pathKey, toPath, type FieldDecoration, type FieldSuggestFn } from './schemaForm'

const props = withDefaults(
  defineProps<{
    modelValue?: unknown
    height?: string
    /** `modes`: the views, e.g. ['text', 'tree', 'form'] (default text, and tree with a schema) */
    options?: { modes?: YamlEditorMode[] } & Record<string, unknown>
    schema?: Record<string, unknown> | null
    secretMask?: YamlSecretMaskOption
    canReveal?: boolean
    revealSecret?: ((path: YamlPath) => Promise<string>) | null
    revealSecrets?: ((paths: YamlPath[]) => Promise<Record<string, string>>) | null
    revealTimeout?: number
    decorations?: FieldDecoration[]
    suggest?: FieldSuggestFn | null
  }>(),
  {
    height: '400px',
    options: () => ({}),
    schema: null,
    secretMask: undefined,
    canReveal: false,
    revealSecret: null,
    revealSecrets: null,
    revealTimeout: undefined,
    decorations: () => [],
    suggest: null,
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  invalid: [invalid: boolean]
  /** A secret shown in the tree: its path, never its value */
  reveal: [path: YamlPath]
}>()

/** A value as YAML text, through the peer's own YAML document */
function toYaml(value: unknown): string {
  if (value === null || value === undefined) return ''
  const { doc } = parseYaml('')
  doc.contents = doc.createNode(value) as typeof doc.contents
  return String(doc)
}

const text = ref(toYaml(props.modelValue))
// The value this face last sent up, so its echo does not rewrite the text
let sent: unknown = Symbol('none')

watch(
  () => props.modelValue,
  (value) => {
    if (value === sent) return
    text.value = toYaml(value)
  },
  { deep: true }
)

function onText(next: string): void {
  text.value = next
  const parsed = parseYaml(next)
  if (parsed.errors.length) {
    emit('invalid', true)
    return
  }
  emit('invalid', false)
  sent = parsed.value ?? null
  emit('update:modelValue', sent)
}

const modes = computed<YamlEditorMode[]>(() => props.options.modes ?? (props.schema ? ['text', 'tree'] : ['text']))

/** One secret's value: `revealSecret`, else the batch call for that one path */
const revealOne = computed(() => {
  if (props.revealSecret) return props.revealSecret
  const many = props.revealSecrets
  if (!many) return undefined
  return async (path: YamlPath) => (await many([path]))[pathKey(path)] ?? ''
})

/** The decorations as the editor takes them: their paths as segments */
const yamlDecorations = computed<YamlDecoration[]>(() => props.decorations.map((d) => ({ ...d, path: toPath(d.path) }) as YamlDecoration))
</script>

<template>
  <VanillaYamlEditor
    :modelValue="text"
    :modes="modes"
    :modeSwitch="modes.length > 1"
    :mode="modes[0]"
    :height="height"
    :schema="(schema ?? undefined) as JsonSchema | undefined"
    :secretMask="secretMask"
    :canReveal="canReveal && !!revealOne"
    :revealSecret="revealOne"
    :revealTimeout="revealTimeout"
    :onReveal="(path: YamlPath) => emit('reveal', path)"
    :decorations="yamlDecorations"
    :suggest="(suggest ?? undefined) as YamlSuggestFn | undefined"
    @update:modelValue="onText"
  />
</template>
