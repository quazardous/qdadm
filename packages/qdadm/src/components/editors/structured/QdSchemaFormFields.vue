<script setup lang="ts">
/**
 * An object's fields in QdSchemaForm (#5645): one field per property, by its
 * schema; a nested object is a group that folds, drawn by this same
 * component. Each field carries its marks (modified, problems), and the app's
 * `#field-<path>` slot replaces it, `#field-extra-<path>` adds under it.
 *
 * Runtime props (#5469): an app's JavaScript build compiles qdadm's .vue.
 */
import { computed, onBeforeUnmount, reactive, ref, type PropType } from 'vue'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import ToggleSwitch from 'primevue/toggleswitch'
import QdSchemaFormSecret from './QdSchemaFormSecret.vue'
import QdFieldDecorations from './QdFieldDecorations.vue'
import {
  fieldKind,
  fieldsOf,
  mergeSuggestions,
  pathKey,
  placeholderOf,
  suggestSourceOf,
  suggestionsOf,
  SuggestRequest,
  type FieldKind,
  type FieldSuggestion,
  type JsonSchemaNode,
  type SuggestionItem,
  type ValuePath,
} from './schemaForm'
import { SlotOutlet, useSchemaForm } from './schemaFormContext'

defineOptions({ name: 'QdSchemaFormFields' })

const props = defineProps({
  /** The object's schema, resolved */
  schema: { type: Object as PropType<JsonSchemaNode>, required: true },
  // Any shape: the object
  value: null,
  path: { type: Array as PropType<ValuePath>, default: () => [] },
  depth: { type: Number, default: 0 },
})
const ctx = useSchemaForm()

interface Field {
  key: string
  name: string
  path: ValuePath
  pathText: string
  schema: JsonSchemaNode | undefined
  value: unknown
  kind: FieldKind
  label: string
  badge: string
  help: string
  /** A secret's help: `x-placeholder`, else `description` */
  secretHelp: string
  placeholder: string
  /** The schema's list, then the app's answer (#5682) */
  suggestions: SuggestionItem[]
  /** `x-suggest`: the app's source, asked while typing; null: none */
  source: string | null
}

// The app's answers by path text, and one request per field: the last answer counts (#5682)
const answers = reactive<Record<string, FieldSuggestion[]>>({})
const requests = new Map<string, SuggestRequest>()
function askSuggestions(f: Field, prefix: string, now: boolean): void {
  const suggest = ctx.suggest()
  const source = f.source
  if (!suggest || !source) return
  let request = requests.get(f.pathText)
  if (!request) requests.set(f.pathText, (request = new SuggestRequest()))
  request.ask(
    () => suggest(source, { path: f.path, prefix, document: ctx.value() }),
    (list) => (answers[f.pathText] = list),
    (error) => console.warn('[qdadm] suggest:', error),
    now
  )
}
onBeforeUnmount(() => requests.forEach((r) => r.cancel()))

const fields = computed<Field[]>(() =>
  fieldsOf(props.schema, props.value, ctx.root()).map(({ key, schema }) => {
    const path = [...props.path, key]
    const value = props.value && typeof props.value === 'object' ? (props.value as Record<string, unknown>)[key] : undefined
    return {
      key,
      name: key,
      path,
      pathText: pathKey(path),
      schema,
      value,
      kind: fieldKind(schema, value),
      label: typeof schema?.title === 'string' ? schema.title : key,
      badge: typeof schema?.['x-label'] === 'string' ? (schema['x-label'] as string) : '',
      help: typeof schema?.description === 'string' ? schema.description : '',
      secretHelp: typeof schema?.['x-placeholder'] === 'string' ? (schema['x-placeholder'] as string) : typeof schema?.description === 'string' ? schema.description : '',
      placeholder: placeholderOf(schema),
      suggestions: mergeSuggestions(suggestionsOf(schema), answers[pathKey(path)] ?? []),
      source: suggestSourceOf(schema),
    }
  })
)

/** A mark (change, problem) at a path or under it */
const under = (keys: Iterable<string>, pathText: string) => {
  for (const k of keys) if (k === pathText || k.startsWith(`${pathText}.`) || k.startsWith(`${pathText}[`)) return true
  return false
}
const isChanged = (f: Field) => under(ctx.changed(), f.pathText)
const problemsOf = (f: Field) => ctx.problems().get(f.pathText) ?? []
const decorationsOf = (f: Field) => ctx.decorations().get(f.pathText) ?? []

// Groups: open to `openDepth`, and any holding a change or a problem; then as the user leaves them
const opened = reactive<Record<string, boolean>>({})
const isOpen = (f: Field) =>
  opened[f.pathText] ?? (props.depth < ctx.openDepth() || under(ctx.changed(), f.pathText) || under(ctx.problems().keys(), f.pathText))
function onToggle(f: Field, e: Event): void {
  const open = (e.target as HTMLDetailsElement).open
  if (open !== isOpen(f)) opened[f.pathText] = open
}

const slotOf = (name: string) => ctx.slots[name]
const scopeOf = (f: Field) => ({
  value: f.value,
  path: f.path,
  schema: f.schema,
  update: (next: unknown) => ctx.update(f.path, next),
  problems: problemsOf(f),
  changed: isChanged(f),
})

/** A secret's « modified » mark: its masks before and after, never its value */
const secretChange = (f: Field) => {
  if (!ctx.hasOriginal()) return ''
  const before = ctx.mask(f.path, ctx.originalAt(f.path)) ?? '∅'
  const after = ctx.mask(f.path, f.value) ?? '∅'
  return before === after ? '' : `${before} → ${after}`
}

const rawText = (v: unknown) => (v === undefined ? '' : JSON.stringify(v, null, 2))

// Chips: what the user is typing, by field
const chipDraft = ref<Record<string, string>>({})
function addChip(f: Field): void {
  const text = (chipDraft.value[f.pathText] ?? '').trim()
  if (!text) return
  const list = Array.isArray(f.value) ? (f.value as string[]) : []
  ctx.update(f.path, [...list, text])
  chipDraft.value[f.pathText] = ''
}
function removeChip(f: Field, i: number): void {
  const list = (Array.isArray(f.value) ? (f.value as string[]) : []).filter((_, j) => j !== i)
  ctx.update(f.path, list)
}
</script>

<template>
  <div class="qd-schema-form-fields">
    <template v-for="f in fields" :key="f.key">
      <SlotOutlet v-if="slotOf(`field-${f.pathText}`)" :fn="slotOf(`field-${f.pathText}`)!" :scope="scopeOf(f)" />

      <details
        v-else-if="f.kind.kind === 'object'"
        class="qd-schema-group"
        :data-path="f.pathText"
        :data-changed="isChanged(f) ? '' : undefined"
        :open="isOpen(f)"
        @toggle="onToggle(f, $event)"
      >
        <summary class="qd-schema-group-head">
          <span class="qd-schema-form-label">{{ f.label }}</span>
          <span v-if="f.badge" class="qd-schema-form-badge">{{ f.badge }}</span>
          <QdFieldDecorations v-if="decorationsOf(f).length" :decorations="decorationsOf(f)" :path="f.path" />
          <span class="qd-schema-group-path">{{ f.pathText }}</span>
          <span v-if="isChanged(f)" class="qd-schema-form-changed" data-changed-mark>{{ ctx.t('modified', 'modified') }}</span>
        </summary>
        <small v-if="f.help" class="qd-schema-form-help">{{ f.help }}</small>
        <small v-for="(m, i) in problemsOf(f)" :key="i" class="qd-schema-form-problem" data-problem>{{ m }}</small>
        <QdSchemaFormFields :schema="f.schema!" :value="f.value" :path="f.path" :depth="depth + 1" />
        <SlotOutlet v-if="slotOf(`field-extra-${f.pathText}`)" :fn="slotOf(`field-extra-${f.pathText}`)!" :scope="scopeOf(f)" />
      </details>

      <div
        v-else
        class="qd-schema-form-field"
        :data-path="f.pathText"
        :data-kind="f.kind.kind"
        :data-changed="isChanged(f) ? '' : undefined"
        :data-invalid="problemsOf(f).length ? '' : undefined"
      >
        <div class="qd-schema-form-head">
          <label class="qd-schema-form-label" :for="ctx.id(f.path)">{{ f.label }}</label>
          <span v-if="f.badge" class="qd-schema-form-badge">{{ f.badge }}</span>
          <QdFieldDecorations v-if="decorationsOf(f).length" :decorations="decorationsOf(f)" :path="f.path" />
          <span v-if="isChanged(f)" class="qd-schema-form-changed" data-changed-mark :title="f.kind.kind === 'secret' ? secretChange(f) || undefined : undefined">
            {{ ctx.t('modified', 'modified') }}<template v-if="f.kind.kind === 'secret' && secretChange(f)"> · {{ secretChange(f) }}</template>
          </span>
        </div>

        <QdSchemaFormSecret v-if="f.kind.kind === 'secret'" :value="f.value" :path="f.path" :input-id="ctx.id(f.path)" :help="f.secretHelp" :label="f.label" />
        <ToggleSwitch
          v-else-if="f.kind.kind === 'boolean'"
          :inputId="ctx.id(f.path)"
          :modelValue="f.value === true"
          :disabled="ctx.readOnly()"
          @update:modelValue="(v: boolean) => ctx.update(f.path, v)"
        />
        <InputNumber
          v-else-if="f.kind.kind === 'number'"
          :inputId="ctx.id(f.path)"
          :modelValue="typeof f.value === 'number' ? f.value : null"
          :min="f.kind.min"
          :max="f.kind.max"
          :placeholder="f.placeholder || undefined"
          :useGrouping="false"
          :maxFractionDigits="f.kind.integer ? 0 : 10"
          :disabled="ctx.readOnly()"
          @update:modelValue="(v: number | null) => ctx.update(f.path, v ?? undefined)"
        />
        <Select
          v-else-if="f.kind.kind === 'enum'"
          :inputId="ctx.id(f.path)"
          :modelValue="f.value"
          :options="f.kind.options"
          :disabled="ctx.readOnly()"
          @update:modelValue="(v: unknown) => ctx.update(f.path, v)"
        />
        <Textarea
          v-else-if="f.kind.kind === 'textarea'"
          :id="ctx.id(f.path)"
          :modelValue="(f.value as string) ?? ''"
          autoResize
          rows="3"
          :placeholder="f.placeholder || undefined"
          :disabled="ctx.readOnly()"
          @update:modelValue="(v: string) => ctx.update(f.path, v)"
        />
        <template v-else-if="f.kind.kind === 'text'">
          <InputText
            :id="ctx.id(f.path)"
            :type="f.kind.inputType"
            :modelValue="(f.value as string) ?? ''"
            :placeholder="f.placeholder || undefined"
            :list="f.suggestions.length || f.source ? `${ctx.id(f.path)}-list` : undefined"
            :autocomplete="f.suggestions.length || f.source ? 'off' : undefined"
            :disabled="ctx.readOnly()"
            @focus="askSuggestions(f, String(f.value ?? ''), true)"
            @update:modelValue="(v: string | undefined) => (ctx.update(f.path, v ?? ''), askSuggestions(f, v ?? '', false))"
          />
          <datalist v-if="f.suggestions.length || f.source" :id="`${ctx.id(f.path)}-list`" data-suggestions>
            <option v-for="o in f.suggestions" :key="o.text" :value="o.text" :label="o.label"></option>
          </datalist>
        </template>
        <div v-else-if="f.kind.kind === 'chips'" class="qd-schema-chips" data-chips>
          <span v-for="(c, i) in (Array.isArray(f.value) ? f.value : [])" :key="i" class="qd-schema-chip">
            {{ c }}
            <button v-if="!ctx.readOnly()" type="button" class="qd-schema-chip-remove" :aria-label="ctx.t('removeValue', 'Remove {value}', { value: c })" @click="removeChip(f, i)">
              <i class="pi pi-times" aria-hidden="true"></i>
            </button>
          </span>
          <InputText
            v-if="!ctx.readOnly()"
            :id="ctx.id(f.path)"
            v-model="chipDraft[f.pathText]"
            :placeholder="ctx.t('addValue', 'Add a value')"
            class="qd-schema-chip-input"
            @keydown.enter.prevent="addChip(f)"
            @blur="addChip(f)"
          />
        </div>
        <pre v-else class="qd-schema-form-raw" :id="ctx.id(f.path)" :title="ctx.t('rawHint', 'Edit it in the raw face')">{{ rawText(f.value) }}</pre>

        <small v-if="f.help && f.kind.kind !== 'secret'" class="qd-schema-form-help">{{ f.help }}</small>
        <small v-for="(m, i) in problemsOf(f)" :key="i" class="qd-schema-form-problem" data-problem>{{ m }}</small>
        <SlotOutlet v-if="slotOf(`field-extra-${f.pathText}`)" :fn="slotOf(`field-extra-${f.pathText}`)!" :scope="scopeOf(f)" />
      </div>
    </template>
  </div>
</template>
