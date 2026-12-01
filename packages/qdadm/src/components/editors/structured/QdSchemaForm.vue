<script setup lang="ts">
/**
 * QdSchemaForm (#5645): a value edited through a form drawn from its JSON
 * Schema. One field per property by its type and format, nested objects as
 * groups that fold, secrets (`format: password`, `writeOnly`) as masked
 * inputs that stay empty. Marks what differs from `original`, shows
 * `problems` under their field, and lets an app with the right reveal a
 * secret, or all of them, for a while, never into the value.
 *
 * StructuredField draws it as its structured face when given a `schema` and
 * no default slot; it is also usable alone.
 *
 * <QdSchemaForm v-model="sheet" :schema="schema" :original="loaded" :problems="problems"
 *   secret-mask="api" can-reveal :reveal-secret="(path) => api.secret(path)" />
 *
 * Runtime props (#5469): an app's JavaScript build compiles qdadm's .vue.
 */
import { computed, onBeforeUnmount, reactive, ref, useSlots, watch, type PropType } from 'vue'
import { useI18n } from '../../../i18n/useI18n'
import QdSchemaFormFields from './QdSchemaFormFields.vue'
import {
  changedPaths,
  fieldKind,
  fieldsOf,
  getAt,
  maskOf,
  pathKey,
  problemsByKey,
  resolveSchema,
  secretPaths,
  setAt,
  toPath,
  type FieldProblem,
  type JsonSchemaNode,
  type SecretMaskOption,
  type ValuePath,
} from './schemaForm'
import { provideSchemaForm } from './schemaFormContext'

const props = defineProps({
  // Any shape: the value edited (an object)
  modelValue: null,
  /** The value's JSON Schema (local `$ref`s resolved) */
  schema: { type: Object as PropType<Record<string, unknown>>, required: true },
  /** The value as loaded: what differs from it is marked « modified » */
  // Any shape: the loaded value
  original: { type: null, default: undefined },
  /** `[{ path, message }]`, the path as text (`a.b[0]`) or segments */
  problems: { type: Array as PropType<FieldProblem[]>, default: () => [] },
  /** A secret's mask: 'full' (default), 'api', 'none', a function (value, path), or masks by path */
  secretMask: { type: [String, Function, Object] as PropType<SecretMaskOption>, default: undefined },
  /** May the user see a secret's value (the app checks the right) */
  canReveal: { type: Boolean, default: false },
  /** Fetch one secret's value, for the user who asked */
  revealSecret: { type: Function as PropType<(path: ValuePath) => Promise<string>>, default: null },
  /** Fetch several in one call, by path text; else `revealSecret` for each */
  revealSecrets: { type: Function as PropType<(paths: ValuePath[]) => Promise<Record<string, string>>>, default: null },
  /** A « Reveal all secrets » button (with `canReveal`) */
  revealAll: { type: Boolean, default: false },
  /** How long a revealed secret stays shown, in ms; 0: until hidden */
  revealTimeout: { type: Number, default: 30000 },
  /** Groups open down to this depth; deeper ones open when they hold a change or a problem */
  openDepth: { type: Number, default: 2 },
  readOnly: { type: Boolean, default: false },
})
const emit = defineEmits<{
  (e: 'update:modelValue', value: unknown): void
  /** The paths (as text) that differ from `original` */
  (e: 'changed', paths: string[]): void
  /** Secrets shown to the user: their paths, never their values */
  (e: 'reveal', payload: { paths: string[] }): void
}>()
const slots = useSlots()
const { tOr } = useI18n()
const t = (key: string, fallback: string, params?: Record<string, unknown>) => tOr(`core.schemaForm.${key}`, fallback, params as never)

const root = computed(() => resolveSchema(props.schema, props.schema))
// The latest value, also between an update and the parent's echo
const current = ref<unknown>(props.modelValue)
watch(
  () => props.modelValue,
  (v) => (current.value = v)
)
function update(path: ValuePath, next: unknown): void {
  current.value = setAt(current.value, path, next)
  emit('update:modelValue', current.value)
}

// --- Changes ---
const changedList = computed(() => (props.original === undefined ? [] : changedPaths(props.original, props.modelValue).map(pathKey)))
const changedSet = computed(() => new Set(changedList.value))
watch(changedList, (next, prev) => {
  if (JSON.stringify(next) !== JSON.stringify(prev)) emit('changed', next)
})

// --- Problems: under their field; those no field shows, above the form ---
const problemMap = computed(() => problemsByKey(props.problems))
function fieldKeys(): Set<string> {
  const out = new Set<string>()
  const walk = (schema: JsonSchemaNode, value: unknown, path: ValuePath, depth: number) => {
    if (depth > 32) return
    for (const { key, schema: s } of fieldsOf(schema, value, props.schema)) {
      const p = [...path, key]
      const v = getAt(value, [key])
      out.add(pathKey(p))
      if (s && fieldKind(s, v).kind === 'object') walk(s, v, p, depth + 1)
    }
  }
  walk(root.value, props.modelValue, [], 0)
  return out
}
const looseProblems = computed(() => {
  const keys = fieldKeys()
  return props.problems.filter((p) => !keys.has(pathKey(toPath(p.path))))
})

// --- Reveal ---
const revealed = reactive<Record<string, string>>({})
const pending = ref(new Set<string>())
const timers = new Map<string, ReturnType<typeof setTimeout>>()

const hide = (path: ValuePath): void => hideKey(pathKey(path))
function hideKey(key: string): void {
  delete revealed[key]
  const timer = timers.get(key)
  if (timer) clearTimeout(timer)
  timers.delete(key)
}
function show(values: Record<string, string>, paths: ValuePath[]): void {
  const keys: string[] = []
  for (const path of paths) {
    const key = pathKey(path)
    if (!(key in values)) continue
    revealed[key] = String(values[key])
    keys.push(key)
    const old = timers.get(key)
    if (old) clearTimeout(old)
    if (props.revealTimeout > 0) timers.set(key, setTimeout(() => hideKey(key), props.revealTimeout))
  }
  if (keys.length) emit('reveal', { paths: keys })
}
async function fetchSecrets(paths: ValuePath[]): Promise<Record<string, string>> {
  if (props.revealSecrets) return (await props.revealSecrets(paths)) ?? {}
  if (!props.revealSecret) return {}
  const out: Record<string, string> = {}
  await Promise.all(
    paths.map(async (path) => {
      out[pathKey(path)] = await props.revealSecret!(path)
    })
  )
  return out
}
async function reveal(paths: ValuePath[]): Promise<void> {
  if (!props.canReveal || (!props.revealSecret && !props.revealSecrets) || !paths.length) return
  const keys = paths.map(pathKey)
  pending.value = new Set([...pending.value, ...keys])
  try {
    show(await fetchSecrets(paths), paths)
  } catch (err) {
    console.warn('[qdadm] QdSchemaForm: revealing a secret failed', err)
  } finally {
    const next = new Set(pending.value)
    keys.forEach((k) => next.delete(k))
    pending.value = next
  }
}
onBeforeUnmount(() => timers.forEach((timer) => clearTimeout(timer)))

/** The secrets that hold a value: what « Reveal all » asks for */
const setSecrets = computed(() =>
  secretPaths(props.schema, props.modelValue).filter((path) => {
    const v = getAt(props.modelValue, path)
    return v !== null && v !== undefined && v !== ''
  })
)
const anyRevealed = computed(() => Object.keys(revealed).length > 0)
const showRevealAll = computed(() => props.revealAll && props.canReveal && setSecrets.value.length > 0)
function onRevealAll(): void {
  if (anyRevealed.value) Object.keys(revealed).forEach(hideKey)
  else void reveal(setSecrets.value)
}

const idPrefix = `qd-sf-${Math.random().toString(36).slice(2, 8)}`

provideSchemaForm({
  root: () => props.schema,
  value: () => props.modelValue,
  update,
  readOnly: () => props.readOnly,
  problems: () => problemMap.value,
  changed: () => changedSet.value,
  originalAt: (path) => getAt(props.original, path),
  hasOriginal: () => props.original !== undefined,
  mask: (path, value) => maskOf(props.secretMask, path, value),
  canReveal: () => props.canReveal && !!(props.revealSecret || props.revealSecrets),
  revealed: () => revealed,
  reveal: (path) => reveal([path]),
  hide,
  pending: () => pending.value,
  openDepth: () => props.openDepth,
  id: (path) => `${idPrefix}-${pathKey(path).replace(/[^\w-]/g, '_')}`,
  slots,
  t,
})

defineExpose({ reveal, hide, revealed })
</script>

<template>
  <div class="qd-schema-form" data-schema-form>
    <div v-if="showRevealAll" class="qd-schema-form-bar">
      <button type="button" class="qd-schema-form-reveal-all" data-reveal-all :disabled="pending.size > 0" @click="onRevealAll">
        <i :class="anyRevealed ? 'pi pi-eye-slash' : 'pi pi-eye'" aria-hidden="true"></i>
        {{ anyRevealed ? t('hideAll', 'Hide all secrets') : t('revealAll', 'Reveal all secrets') }}
      </button>
    </div>
    <ul v-if="looseProblems.length" class="qd-schema-form-problems" data-loose-problems>
      <li v-for="(p, i) in looseProblems" :key="i">
        <code>{{ typeof p.path === 'string' ? p.path : pathKey(p.path) || '/' }}</code> {{ p.message }}
      </li>
    </ul>
    <QdSchemaFormFields :schema="root" :value="modelValue" :path="[]" :depth="0" />
  </div>
</template>
