<script setup lang="ts">
/**
 * VanillaYamlEditor - a YAML text with text, tree and form views (#4303)
 *
 * Wraps @quazardous/vanilla-yamleditor (an optional peer): CodeMirror text,
 * a technical tree, and a form generated from a JSON Schema, whose edits keep
 * the file's comments and formatting. v-model is the YAML text. The default
 * view is the lib's: form with a schema, tree without.
 *
 * <VanillaYamlEditor v-model="yaml" :schema="schema" :problems="serverProblems" />
 *
 * Schema titles and descriptions go through the catalogue, so they can be
 * i18n keys; the editor's own texts are core.yamlEditor.*.
 *
 * Secrets (#5649, #5662): `secretMask`, `canReveal`, `revealSecret`,
 * `revealTimeout` and `onReveal` are the lib's, passed as they are; its labels
 * (a set secret's line, Replace, the text view's marker) are core.yamlEditor.secret*.
 *
 * Decorations (#5671): `decorations`, the lib's icons by path (a tooltip, a
 * click), after the key in the tree and the form and in the text view's gutter.
 *
 * Suggestions (#5682): `suggest`, the app's source for `x-suggest` fields, in
 * every view; `completion` (on by default with a schema) the text view's
 * completion of keys and values from the schema.
 *
 * Remove button (#5726): `removeButton`, where the tree puts an entry's ×:
 * right after its value (`'after'`, the default) or before its key (`'before'`).
 */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  createYamlEditor,
  type JsonSchema,
  type ParsedYaml,
  type YamlEditor,
  type YamlEditorMode,
  type YamlEditorStatus,
  type YamlProblemInput,
  type YamlPath,
  type YamlSecretMaskOption,
  type YamlDecoration,
  type YamlSuggestFn,
} from '@quazardous/vanilla-yamleditor'
import '@quazardous/vanilla-yamleditor/styles.css'
import { useI18n } from '../../../i18n/useI18n'

interface Props {
  modelValue?: string
  mode?: YamlEditorMode
  /** The views offered, in the order of their buttons (default all three). */
  modes?: YamlEditorMode[]
  /** Show the view buttons (the bar keeps its status). */
  modeSwitch?: boolean
  schema?: JsonSchema
  validator?: (value: unknown, parsed: ParsedYaml) => YamlProblemInput[]
  /** Problems found elsewhere (a server check), shown on their line and field. */
  problems?: YamlProblemInput[]
  /** Warn on valid YAML that is likely a typo (`key ::`). */
  lint?: boolean
  readOnly?: boolean
  mainMenuBar?: boolean
  height?: string
  /** What a set secret shows: 'full' (default), 'api', 'none', a function, or masks by path */
  secretMask?: YamlSecretMaskOption
  /** May the user see a secret's value (the app checks the right) */
  canReveal?: boolean
  /** Fetch a secret's value for the user who asked */
  revealSecret?: (path: YamlPath) => Promise<string>
  /** How long a revealed secret stays shown, in ms (default 30000) */
  revealTimeout?: number
  /** A secret was revealed: its path, never its value */
  onReveal?: (path: YamlPath) => void
  /** Icons on entries, by path, in every view; they never touch the text */
  decorations?: YamlDecoration[]
  /** The app's values for `x-suggest` fields: `(source, { path, prefix, document })`, in every view */
  suggest?: YamlSuggestFn
  /** The text view completes keys and values from the schema (default: on with a schema) */
  completion?: boolean
  /** The tree: the remove button (×) right after the entry's value (`'after'`, default) or before its key (`'before'`) */
  removeButton?: 'after' | 'before'
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  mode: undefined,
  modes: undefined,
  modeSwitch: true,
  schema: undefined,
  validator: undefined,
  problems: () => [],
  lint: true,
  readOnly: false,
  mainMenuBar: true,
  height: '400px',
  secretMask: undefined,
  canReveal: false,
  revealSecret: undefined,
  revealTimeout: undefined,
  onReveal: undefined,
  decorations: () => [],
  suggest: undefined,
  completion: undefined,
  removeButton: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:mode': [mode: YamlEditorMode]
  /** After each change: the parsed value, syntax errors and problems. */
  status: [status: YamlEditorStatus]
}>()

const { tOr, locale } = useI18n()
const container = ref<HTMLDivElement | null>(null)
let editor: YamlEditor | null = null
// The text this component last sent up, so its echo is not written back
let emitted: string | null = null

function labels() {
  const n = (key: string, one: string, many: string) => (count: number) => tOr(`core.yamlEditor.${key}`, `${one} | ${many}`, { count })
  return {
    text: tOr('core.yamlEditor.text', 'Text'),
    tree: tOr('core.yamlEditor.tree', 'Tree'),
    form: tOr('core.yamlEditor.form', 'Form'),
    modes: tOr('core.yamlEditor.modes', 'View'),
    syntaxBlocked: tOr('core.yamlEditor.syntaxBlocked', 'Fix the syntax errors before switching to the tree or the form'),
    syntaxErrors: n('syntaxErrors', '{count} syntax error', '{count} syntax errors'),
    // The tree and the form while the text does not parse: a banner and its button
    unparsable: n('unparsable', 'The text does not parse ({count} syntax error): its last valid state, read only', 'The text does not parse ({count} syntax errors): its last valid state, read only'),
    syntaxErrorAt: (line: number, message: string) => tOr('core.yamlEditor.syntaxErrorAt', 'Line {line}: {message}', { line, message }),
    goToError: tOr('core.yamlEditor.goToError', 'Go to the error'),
    requiredEntry: tOr('core.yamlEditor.requiredEntry', 'Required: cannot be removed'),
    warnings: n('warnings', '{count} warning', '{count} warnings'),
    colonKey: (key: string, suggestion: string) => tOr('core.yamlEditor.colonKey', 'The key is "{key}": did you mean "{suggestion}:"?', { key, suggestion }),
    spacedKey: (key: string) => tOr('core.yamlEditor.spacedKey', 'The key "{key}" starts or ends with a space', { key }),
    addItem: tOr('core.yamlEditor.addItem', 'Add item'),
    addKey: tOr('core.yamlEditor.addKey', 'Add'),
    newKey: tOr('core.yamlEditor.newKey', 'new key'),
    remove: tOr('core.yamlEditor.remove', 'Remove'),
    rename: tOr('core.yamlEditor.rename', 'Key name'),
    empty: tOr('core.yamlEditor.empty', '(empty)'),
    alias: tOr('core.yamlEditor.alias', 'An alias, edit it in the text view'),
    count: n('count', '{count} entry', '{count} entries'),
    secretPlaceholder: tOr('core.yamlEditor.secretPlaceholder', 'Unchanged if left empty'),
    secretShow: tOr('core.yamlEditor.secretShow', 'Show'),
    secretHide: tOr('core.yamlEditor.secretHide', 'Hide'),
    secretReveal: tOr('core.yamlEditor.secretReveal', 'Show the current value'),
    secretRevealFailed: tOr('core.yamlEditor.secretRevealFailed', 'The value could not be shown'),
    secretSet: tOr('core.yamlEditor.secretSet', 'set'),
    secretReplace: tOr('core.yamlEditor.secretReplace', 'Replace'),
    secretCancel: tOr('core.yamlEditor.secretCancel', 'Cancel'),
    secretNew: tOr('core.yamlEditor.secretNew', 'New value (unchanged if empty)'),
    secretWillReplace: tOr('core.yamlEditor.secretWillReplace', 'Will replace the current secret'),
    secretText: tOr('core.yamlEditor.secretText', 'A secret: left as is, it is kept; select it and type to replace it'),
  }
}

/** The schema's checks, in the app's language (#5763) */
function schemaMessages() {
  const m = (key: string, fallback: string, param: string) => (value: string | number) => tOr(`core.yamlEditor.schema.${key}`, fallback, { [param]: value })
  return {
    type: m('type', 'Must be {expected}', 'expected'),
    enum: m('enum', 'Must be one of: {values}', 'values'),
    const: m('const', 'Must be {value}', 'value'),
    minimum: m('minimum', 'Must be ≥ {n}', 'n'),
    maximum: m('maximum', 'Must be ≤ {n}', 'n'),
    exclusiveMinimum: m('exclusiveMinimum', 'Must be > {n}', 'n'),
    exclusiveMaximum: m('exclusiveMaximum', 'Must be < {n}', 'n'),
    multipleOf: m('multipleOf', 'Must be a multiple of {n}', 'n'),
    minLength: m('minLength', 'At least {n} characters', 'n'),
    maxLength: m('maxLength', 'At most {n} characters', 'n'),
    pattern: m('pattern', 'Must match {pattern}', 'pattern'),
    required: m('required', '"{key}" is required', 'key'),
    additional: m('additional', '"{key}" is not allowed here', 'key'),
    propertyName: m('propertyName', '"{key}" is not an allowed name here', 'key'),
    minItems: m('minItems', 'At least {n} items', 'n'),
    maxItems: m('maxItems', 'At most {n} items', 'n'),
    oneOf: m('oneOf', 'Must match one of: {variants}', 'variants'),
    deprecated: m('deprecated', '"{key}" is deprecated', 'key'),
  }
}

/** The secret options, as the lib takes them */
const secretProps = () => ({
  secretMask: props.secretMask,
  canReveal: props.canReveal,
  revealSecret: props.revealSecret,
  revealTimeout: props.revealTimeout,
  onReveal: props.onReveal,
})

/** A schema title or description: an i18n key when the catalogue has it, else the text itself. */
const translate = (text: string) => tOr(text, text)

onMounted(() => {
  if (!container.value) return
  editor = createYamlEditor({
    target: container.value,
    props: {
      content: props.modelValue,
      mode: props.mode,
      modes: props.modes,
      modeSwitch: props.modeSwitch,
      schema: props.schema,
      validator: props.validator,
      problems: props.problems,
      lint: props.lint,
      readOnly: props.readOnly,
      mainMenuBar: props.mainMenuBar,
      ...secretProps(),
      decorations: props.decorations,
      suggest: props.suggest,
      completion: props.completion,
      removeButton: props.removeButton,
      labels: labels(),
      schemaMessages: schemaMessages(),
      translate,
      onChange: (text, status) => {
        emitted = text
        emit('update:modelValue', text)
        emit('status', status)
      },
      onChangeMode: (mode) => emit('update:mode', mode),
    },
  })
  emit('status', editor.status())
})

watch(
  () => props.modelValue,
  (value) => {
    if (!editor || value === emitted || value === editor.get()) return
    editor.update(value ?? '')
    emit('status', editor.status())
  }
)
watch(
  () => [props.schema, props.validator, props.problems, props.lint, props.readOnly, props.mainMenuBar, props.modes, props.modeSwitch] as const,
  () => {
    editor?.updateProps({ schema: props.schema, validator: props.validator, problems: props.problems, lint: props.lint, readOnly: props.readOnly, mainMenuBar: props.mainMenuBar, modes: props.modes, modeSwitch: props.modeSwitch })
    if (editor) emit('status', editor.status())
  }
)
watch(
  () => [props.secretMask, props.canReveal, props.revealSecret, props.revealTimeout, props.onReveal] as const,
  () => editor?.updateProps(secretProps())
)
watch(
  () => props.decorations,
  (decorations) => editor?.updateProps({ decorations })
)
watch(
  () => [props.suggest, props.completion] as const,
  ([suggest, completion]) => editor?.updateProps({ suggest, completion })
)
watch(
  () => props.removeButton,
  (removeButton) => editor?.updateProps({ removeButton: removeButton ?? 'after' })
)
watch(locale, () => editor?.updateProps({ labels: labels(), schemaMessages: schemaMessages() }))
watch(
  () => props.mode,
  (mode) => mode && editor?.setMode(mode)
)

onBeforeUnmount(() => {
  editor?.destroy()
  editor = null
})

defineExpose({
  /** The underlying vanilla-yamleditor instance. */
  editor: () => editor,
  revealPath: (path: (string | number)[]) => editor?.revealPath(path),
  focus: () => editor?.focus(),
})
</script>

<template>
  <div ref="container" class="qd-yaml-editor" :style="{ height }"></div>
</template>
