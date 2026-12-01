<script setup lang="ts">
/**
 * QdSecretInput (#5645, #5649): a secret's input, masked and empty on load;
 * its mask (or its help) says whether a value is set. Typed, it sends the new
 * value; emptied, the value it had; left blank, nothing. The eye shows what
 * was typed, or asks the app for the value in place (`reveal`): shown here
 * only, read-only, never sent up. Used by QdSchemaForm and the schema builder.
 *
 * Runtime props (#5469): an app's JavaScript build compiles qdadm's .vue.
 */
import { computed, ref, type PropType } from 'vue'
import InputText from 'primevue/inputtext'
import { useI18n } from '../../../i18n/useI18n'

const props = defineProps({
  // Any shape: the value in place
  value: null,
  inputId: { type: String, default: undefined },
  /** What the field shows when a value is set; null: its help */
  mask: { type: String as PropType<string | null>, default: null },
  help: { type: String, default: '' },
  label: { type: String, default: '' },
  canReveal: { type: Boolean, default: false },
  /** The value the app served, while shown */
  revealed: { type: String, default: undefined },
  pending: { type: Boolean, default: false },
  readOnly: { type: Boolean, default: false },
})
const emit = defineEmits<{
  /** The new value; the one it had when emptied */
  (e: 'update', value: unknown): void
  (e: 'reveal'): void
  (e: 'hide'): void
}>()
const { tOr } = useI18n()
const t = (key: string, fallback: string) => tOr(`core.schemaForm.${key}`, fallback)

const typed = ref('')
const showTyped = ref(false)
// The value before the first keystroke: emptied, the field puts it back
let base: unknown = undefined
let edited = false

const isSet = computed(() => props.value !== null && props.value !== undefined && props.value !== '')
const shownMask = computed(() => (isSet.value ? props.mask : null))
const isRevealed = computed(() => props.revealed !== undefined)
const shown = computed(() => (isRevealed.value ? (props.revealed as string) : typed.value))
const inputType = computed(() => (isRevealed.value || showTyped.value ? 'text' : 'password'))

function onInput(next: string | undefined): void {
  if (isRevealed.value) return
  const text = next ?? ''
  if (!edited) {
    base = props.value
    edited = true
  }
  typed.value = text
  emit('update', text === '' ? base : text)
}

const eye = computed<'typed' | 'reveal' | 'hide' | null>(() => {
  if (isRevealed.value) return 'hide'
  if (typed.value) return 'typed'
  if (props.canReveal && isSet.value) return 'reveal'
  return null
})
function onEye(): void {
  if (eye.value === 'hide') emit('hide')
  else if (eye.value === 'typed') showTyped.value = !showTyped.value
  else if (eye.value === 'reveal') emit('reveal')
}
const eyeLabel = computed(() => {
  if (eye.value === 'hide') return t('hideSecret', 'Hide the secret')
  if (eye.value === 'typed') return showTyped.value ? t('hideTyped', 'Hide what you typed') : t('showTyped', 'Show what you typed')
  return t('revealSecret', 'Reveal the secret')
})
</script>

<template>
  <div class="qd-schema-secret" :data-secret="isSet ? 'set' : 'empty'" :data-revealed="isRevealed ? '' : undefined">
    <InputText
      :id="inputId"
      :modelValue="shown"
      :type="inputType"
      :placeholder="shownMask ?? help ?? ''"
      :title="shownMask && help ? help : undefined"
      :aria-label="inputId ? undefined : label || undefined"
      :readonly="readOnly || isRevealed"
      :disabled="readOnly && !isRevealed"
      autocomplete="new-password"
      spellcheck="false"
      class="qd-schema-secret-input"
      @update:modelValue="onInput"
      @blur="isRevealed && emit('hide')"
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
  <small v-if="shownMask && help" class="qd-schema-form-help">{{ help }}</small>
</template>
