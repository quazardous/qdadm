<script setup lang="ts">
/**
 * StructuredField - a value edited through a structured face or as raw text (#5333)
 *
 * The default slot is the structured face (a form, chips, a picker); a toggle
 * opens the raw face of the same value, in JSON or YAML. Both bind the same
 * v-model.
 *
 *   <StructuredField v-model="scopes" format="yaml">
 *     <PermissionEditor v-model="scopes" :permissions="all" />
 *   </StructuredField>
 *
 * The raw faces are registered by the entries of their optional peers:
 * import '@quazardous/qdadm/editors/json' or '@quazardous/qdadm/editors/yaml'
 * once in the app.
 *
 * Props:
 * - modelValue: the value
 * - rawValue / update:rawValue: a separate binding for the raw face, when its shape differs
 * - format: 'json' (default) or 'yaml'
 * - mode / update:mode: 'structured' or 'raw', controlled
 * - defaultMode: the first face (default 'structured')
 * - rawHeight: the raw editor's height (default 400px)
 * - rawOptions: the format's own options (JSON: { mode: 'text' | 'tree' | 'table' };
 *   YAML: { modes: ['text', 'tree', 'form'] }, default text, and tree with a schema)
 * - label, showToggle
 * - guardInvalid: stay on the raw face while its text is invalid (default true)
 * - invalidMessage: the message shown when a switch is refused (default from the catalogue)
 *
 * Events: update:modelValue, update:rawValue, update:mode, invalid (true / false)
 *
 * From a schema (#5645): given `schema` and no default slot, the structured
 * face is QdSchemaForm, drawn from it, and the secrets the schema marks
 * (`format: password`, `writeOnly`) show in the raw face as their mask only.
 * A mask left as is keeps the secret, a key removed comes back; anything
 * typed in its place is a new secret.
 * - schema, original, problems, secretMask, canReveal, revealSecret,
 *   revealSecrets, revealAll, revealTimeout: QdSchemaForm's (see it)
 * - slots `#field-<path>` and `#field-extra-<path>`: passed to the form
 * - events: changed (paths), reveal ({ paths })
 *
 * Decorations (#5671): `decorations`, `[{ path, icon, text, severity, tooltip,
 * onClick }]`, the app's icons on fields by path: after the label in the
 * form, and in every view of the YAML face (vanilla-yamleditor's own).
 *
 * Suggestions (#5682): `suggest`, `(source, { path, prefix, document })`, the
 * app's values for `x-suggest` fields, in the form and every view of the YAML face.
 */
import { ref, computed, watch, nextTick, useSlots } from 'vue'
import SelectButton from 'primevue/selectbutton'
import QdMessage from '../../base/QdMessage.vue'
import { useI18n } from '../../../i18n/useI18n'
import { getStructuredFace, structuredFaceOptions, type StructuredFormat } from './faces'
import QdSchemaForm from './QdSchemaForm.vue'
import { changedPaths, maskValue, pathKey, toPath, unmaskValue, type FieldDecoration, type FieldProblem, type FieldSuggestFn, type SecretMaskOption, type ValuePath } from './schemaForm'

export type StructuredViewMode = 'structured' | 'raw'

interface Props {
  modelValue?: unknown
  rawValue?: unknown
  format?: StructuredFormat
  mode?: StructuredViewMode | null
  defaultMode?: StructuredViewMode
  rawHeight?: string
  rawOptions?: Record<string, unknown>
  label?: string | null
  showToggle?: boolean
  guardInvalid?: boolean
  invalidMessage?: string | null
  schema?: Record<string, unknown> | null
  original?: unknown
  problems?: FieldProblem[]
  secretMask?: SecretMaskOption
  canReveal?: boolean
  revealSecret?: ((path: ValuePath) => Promise<string>) | null
  revealSecrets?: ((paths: ValuePath[]) => Promise<Record<string, string>>) | null
  revealAll?: boolean
  revealTimeout?: number
  decorations?: FieldDecoration[]
  /** The app's values for `x-suggest` fields (#5682) */
  suggest?: FieldSuggestFn | null
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => ({}),
  rawValue: undefined,
  format: 'json',
  mode: null,
  defaultMode: 'structured',
  rawHeight: '400px',
  rawOptions: () => ({}),
  label: null,
  showToggle: true,
  guardInvalid: true,
  invalidMessage: null,
  schema: null,
  original: undefined,
  problems: () => [],
  secretMask: undefined,
  canReveal: false,
  revealSecret: null,
  revealSecrets: null,
  revealAll: false,
  revealTimeout: 30000,
  decorations: () => [],
  suggest: null,
})

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  'update:rawValue': [value: unknown]
  'update:mode': [value: StructuredViewMode]
  invalid: [invalid: boolean]
  changed: [paths: string[]]
  reveal: [payload: { paths: string[] }]
}>()

const slots = useSlots()
/** The form from the schema: a schema and no structured face of the app's */
const generated = computed(() => !!props.schema && !slots.default)
const fieldSlots = computed(() => Object.keys(slots).filter((name) => name.startsWith('field-')))

const { tOr } = useI18n()

const face = computed(() => getStructuredFace(props.format))
const internalMode = ref<StructuredViewMode>(props.defaultMode)
const invalid = ref(false)
/**
 * A switch to the structured face refused while the text is invalid: what
 * shows the message (#5763). Shown while typing, it came back at each key
 * half typed; it goes once the text parses.
 */
const refused = ref(false)
/**
 * The toggle drawn again after a refused switch: PrimeVue's SelectButton
 * keeps the option it was clicked to, the face did not change, so it showed
 * the structured face chosen and the next click on it did nothing
 */
const toggleKey = ref(0)

const viewMode = computed<StructuredViewMode>({
  get: () => props.mode ?? internalMode.value,
  set: (next) => {
    // Leaving the raw face with an invalid text would drop what the user typed
    if (props.guardInvalid && invalid.value && viewMode.value === 'raw' && next === 'structured') {
      refused.value = true
      toggleKey.value++
      return
    }
    if (props.mode !== null) emit('update:mode', next)
    else internalMode.value = next
  },
})

watch(
  () => props.mode,
  (next) => {
    if (next) internalMode.value = next
  }
)

const formatLabel = computed(() => (props.format === 'yaml' ? 'YAML' : 'JSON'))
const options = computed(() => [
  { label: tOr('core.structuredField.structured', 'Structured'), value: 'structured' as const, icon: 'pi pi-list' },
  { label: formatLabel.value, value: 'raw' as const, icon: 'pi pi-code' },
])
const message = computed(
  () => props.invalidMessage ?? tOr('core.structuredField.invalid', 'Invalid {format}: fix it before switching views', { format: formatLabel.value })
)

const separateRaw = computed(() => props.rawValue !== undefined)
// The raw face's last value: the same object back while its masked value is unchanged, so its text is not rewritten
let lastRaw: unknown = undefined
// The face's text hides the secrets itself (#5661): it gets the real value
const faceMasks = computed(() => !!structuredFaceOptions(props.format).masksSecrets)
const rawModel = computed(() => {
  if (separateRaw.value) return props.rawValue
  if (!props.schema || faceMasks.value) return props.modelValue
  const masked = maskValue(props.modelValue, props.schema, props.secretMask)
  if (lastRaw !== undefined && JSON.stringify(masked) === JSON.stringify(lastRaw)) return lastRaw
  return masked
})

function onRaw(value: unknown): void {
  if (separateRaw.value) emit('update:rawValue', value)
  else if (props.schema && !faceMasks.value) {
    lastRaw = value
    emit('update:modelValue', unmaskValue(value, props.modelValue, props.schema, props.secretMask))
  } else emit('update:modelValue', value)
}

// What differs from `original`, in either face
watch(
  () => (props.original === undefined ? null : JSON.stringify(changedPaths(props.original, props.modelValue).map(pathKey))),
  (next, prev) => {
    if (next !== null && next !== prev) emit('changed', JSON.parse(next))
  }
)

// The YAML face with a schema (#5656): the schema and the secret options, its tree's eye revealing one secret
const secretFaceProps = computed(() =>
  props.format === 'yaml' && props.schema
    ? {
        schema: props.schema,
        secretMask: props.secretMask,
        canReveal: props.canReveal,
        revealSecret: props.revealSecret,
        revealSecrets: props.revealSecrets,
        revealTimeout: props.revealTimeout,
      }
    : {}
)
// The YAML face draws the decorations (#5671) and asks the suggestions (#5682) in its views; the JSON face has neither
const decorationFaceProps = computed(() => (props.format === 'yaml' ? { decorations: props.decorations, suggest: props.suggest } : {}))
function onRawReveal(path: ValuePath): void {
  emit('reveal', { paths: [pathKey(path)] })
}

/** From a problem in the raw face: the structured face, at its field */
async function openProblem(path: ValuePath | string): Promise<void> {
  viewMode.value = 'structured'
  if (viewMode.value !== 'structured') return
  await nextTick()
  const key = pathKey(toPath(path))
  const nodes = rootEl.value ? (Array.from(rootEl.value.querySelectorAll('[data-path]')) as HTMLElement[]) : []
  const el = nodes.find((n) => n.dataset.path === key)
  if (!el) return
  el.scrollIntoView?.({ block: 'nearest' })
  const target = el.querySelector('input, textarea, [tabindex]') as HTMLElement | null
  target?.focus()
}
const rootEl = ref<HTMLElement | null>(null)

function onInvalid(next: boolean): void {
  if (invalid.value === next) return
  invalid.value = next
  if (!next) refused.value = false
  emit('invalid', next)
}

defineExpose({ viewMode, invalid })
</script>

<template>
  <div ref="rootEl" class="structured-field" :data-format="format">
    <div v-if="showToggle || label" class="field-header">
      <label v-if="label" class="field-label">{{ label }}</label>
      <SelectButton
        v-if="showToggle"
        :key="toggleKey"
        v-model="viewMode"
        :options="options"
        optionLabel="label"
        optionValue="value"
        :allowEmpty="false"
        class="mode-toggle"
      >
        <template #option="{ option }">
          <i :class="option.icon"></i>
          <span class="toggle-label">{{ option.label }}</span>
        </template>
      </SelectButton>
    </div>

    <div v-if="viewMode === 'raw'" class="raw-view">
      <QdMessage v-if="guardInvalid && invalid && refused" severity="error" :closable="false" class="raw-error">
        {{ message }}
      </QdMessage>
      <ul v-if="schema && problems.length" class="raw-problems" data-raw-problems>
        <li v-for="(p, i) in problems" :key="i">
          <button type="button" class="raw-problem" @click="openProblem(p.path)">
            <code>{{ pathKey(toPath(p.path)) || '/' }}</code> {{ p.message }}
          </button>
        </li>
      </ul>
      <component
        :is="face"
        v-if="face"
        :modelValue="rawModel"
        :height="rawHeight"
        :options="rawOptions"
        v-bind="{ ...secretFaceProps, ...decorationFaceProps }"
        @update:modelValue="onRaw"
        @invalid="onInvalid"
        @reveal="onRawReveal"
      />
    </div>

    <div v-else class="structured-view">
      <QdSchemaForm
        v-if="generated"
        :modelValue="modelValue"
        :schema="schema!"
        :original="original"
        :problems="problems"
        :secretMask="secretMask"
        :canReveal="canReveal"
        :revealSecret="revealSecret ?? undefined"
        :revealSecrets="revealSecrets ?? undefined"
        :revealAll="revealAll"
        :revealTimeout="revealTimeout"
        :decorations="decorations"
        :suggest="suggest ?? undefined"
        @update:modelValue="(v: unknown) => emit('update:modelValue', v)"
        @reveal="(payload: { paths: string[] }) => emit('reveal', payload)"
      >
        <template v-for="name in fieldSlots" :key="name" #[name]="scope">
          <slot :name="name" v-bind="scope"></slot>
        </template>
      </QdSchemaForm>
      <slot v-else></slot>
    </div>
  </div>
</template>

<style scoped>
.structured-field {
  width: 100%;
}

.field-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.field-label {
  font-weight: 600;
  font-size: 0.95rem;
}

.mode-toggle {
  flex-shrink: 0;
}

.mode-toggle :deep(.p-button) {
  padding: 0.35rem 0.6rem;
  font-size: 0.8rem;
}

.mode-toggle :deep(.p-button i) {
  font-size: 0.75rem;
  margin-right: 0.25rem;
}

.toggle-label {
  display: none;
}

@media (min-width: 640px) {
  .toggle-label {
    display: inline;
  }
}

.raw-view {
  margin-top: 0.25rem;
}

.raw-error {
  margin-bottom: 0.5rem;
}

.raw-problems {
  list-style: none;
  margin: 0 0 0.5rem;
  padding: 0;
}

.raw-problem {
  background: none;
  border: 0;
  padding: 0.1rem 0;
  cursor: pointer;
  color: var(--p-red-600, #dc2626);
  text-align: left;
  font: inherit;
  font-size: 0.85rem;
}
</style>
