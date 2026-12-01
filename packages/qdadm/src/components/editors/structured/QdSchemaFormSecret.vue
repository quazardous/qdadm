<script setup lang="ts">
/**
 * A secret field of QdSchemaForm (#5645): a masked input, empty on load; its
 * mask (or its help) says whether a value is set. Typed, it sets the value;
 * emptied, it puts back the value it had; left blank, nothing changes. With
 * `canReveal`, the eye asks the app for the value and shows it here only,
 * read-only, never in the form's value.
 *
 * Runtime props (#5469): an app's JavaScript build compiles qdadm's .vue.
 */
import { computed, ref, type PropType } from 'vue'
import InputText from 'primevue/inputtext'
import { pathKey, type ValuePath } from './schemaForm'
import { useSchemaForm } from './schemaFormContext'

const props = defineProps({
  // Any shape: the value in place
  value: null,
  path: { type: Array as PropType<ValuePath>, required: true },
  inputId: { type: String, required: true },
  help: { type: String, default: '' },
  label: { type: String, default: '' },
})
const ctx = useSchemaForm()
const key = computed(() => pathKey(props.path))

const typed = ref('')
const showTyped = ref(false)
// The value before this field's first keystroke: emptied, the field puts it back
let base: unknown = undefined
let edited = false

const isSet = computed(() => props.value !== null && props.value !== undefined && props.value !== '')
const mask = computed(() => (isSet.value ? ctx.mask(props.path, props.value) : null))
const revealed = computed<string | undefined>(() => ctx.revealed()[key.value])
const pending = computed(() => ctx.pending().has(key.value))

const shown = computed(() => revealed.value ?? typed.value)
const inputType = computed(() => (revealed.value !== undefined || showTyped.value ? 'text' : 'password'))
const placeholder = computed(() => mask.value ?? props.help ?? '')

function onInput(next: string | undefined): void {
  if (revealed.value !== undefined) return
  const text = next ?? ''
  if (!edited) {
    base = props.value
    edited = true
  }
  typed.value = text
  ctx.update(props.path, text === '' ? base : text)
}

const eye = computed<'typed' | 'reveal' | 'hide' | null>(() => {
  if (revealed.value !== undefined) return 'hide'
  if (typed.value) return 'typed'
  if (ctx.canReveal() && isSet.value) return 'reveal'
  return null
})

function onEye(): void {
  if (eye.value === 'hide') ctx.hide(props.path)
  else if (eye.value === 'typed') showTyped.value = !showTyped.value
  else if (eye.value === 'reveal') void ctx.reveal(props.path)
}

const eyeLabel = computed(() => {
  if (eye.value === 'hide') return ctx.t('hideSecret', 'Hide the secret')
  if (eye.value === 'typed') return showTyped.value ? ctx.t('hideTyped', 'Hide what you typed') : ctx.t('showTyped', 'Show what you typed')
  return ctx.t('revealSecret', 'Reveal the secret')
})
</script>

<template>
  <div class="qd-schema-secret" :data-secret="isSet ? 'set' : 'empty'" :data-revealed="revealed !== undefined ? '' : undefined">
    <InputText
      :id="inputId"
      :modelValue="shown"
      :type="inputType"
      :placeholder="placeholder"
      :title="mask && help ? help : undefined"
      :readonly="ctx.readOnly() || revealed !== undefined"
      :disabled="ctx.readOnly() && revealed === undefined"
      autocomplete="new-password"
      spellcheck="false"
      class="qd-schema-secret-input"
      @update:modelValue="onInput"
      @blur="revealed !== undefined && ctx.hide(path)"
    />
    <button
      v-if="eye"
      type="button"
      class="qd-schema-secret-eye"
      :aria-label="eyeLabel"
      :title="eyeLabel"
      :data-eye="eye"
      :disabled="pending"
      @mousedown.prevent
      @click="onEye"
    >
      <i :class="pending ? 'pi pi-spin pi-spinner' : eye === 'hide' || (eye === 'typed' && showTyped) ? 'pi pi-eye-slash' : 'pi pi-eye'" aria-hidden="true"></i>
    </button>
  </div>
  <small v-if="mask && help" class="qd-schema-form-help">{{ help }}</small>
</template>
