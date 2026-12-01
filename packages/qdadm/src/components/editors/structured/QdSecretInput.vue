<script setup lang="ts">
/**
 * QdSecretInput (#5645, #5649, #5657): a secret, used by QdSchemaForm and the
 * schema builder.
 *
 * A set secret shows as a value, never as a placeholder: a lock, its mask in
 * plain text, « set »; the eye asks the app for the value (`reveal`) and shows
 * it there, read-only, never sent up. « Replace » opens a masked, empty input:
 * typed, it sends the new value; « Cancel » puts the old one back. An empty
 * secret is the input itself, its help as placeholder.
 *
 * Runtime props (#5469): an app's JavaScript build compiles qdadm's .vue.
 */
import { computed, nextTick, ref, type PropType } from 'vue'
import InputText from 'primevue/inputtext'
import { useI18n } from '../../../i18n/useI18n'

const props = defineProps({
  // Any shape: the value in place
  value: null,
  inputId: { type: String, default: undefined },
  /** What a set secret shows; null: « set » alone */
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
  /** The new value; the one it had, on « Cancel » or when emptied */
  (e: 'update', value: unknown): void
  (e: 'reveal'): void
  (e: 'hide'): void
}>()
const { tOr } = useI18n()
const t = (key: string, fallback: string) => tOr(`core.schemaForm.${key}`, fallback)

const typed = ref('')
const showTyped = ref(false)
// The input is open: « Replace » on a set secret, or a value typed in an empty one
const editing = ref(false)
// The value before the first keystroke: emptied or cancelled, it comes back
let base: unknown = undefined
let edited = false
const inputEl = ref<{ $el?: HTMLElement } | null>(null)

const isSet = computed(() => props.value !== null && props.value !== undefined && props.value !== '')
const isRevealed = computed(() => props.revealed !== undefined)
/** The set value shown as a value (#5657), until « Replace » */
const showsValue = computed(() => isSet.value && !editing.value)
/** It was set before this field changed it: « Cancel » has something to put back */
const wasSet = computed(() => (edited ? base !== null && base !== undefined && base !== '' : isSet.value))

function onInput(next: string | undefined): void {
  const text = next ?? ''
  if (!edited) {
    base = props.value
    edited = true
  }
  editing.value = true
  typed.value = text
  emit('update', text === '' ? base : text)
}

async function replace(): Promise<void> {
  if (isRevealed.value) emit('hide')
  editing.value = true
  await nextTick()
  inputEl.value?.$el?.focus?.()
}

function cancel(): void {
  if (edited) emit('update', base)
  typed.value = ''
  showTyped.value = false
  editing.value = false
  edited = false
  base = undefined
}

const revealLabel = computed(() => (isRevealed.value ? t('hideSecret', 'Hide the secret') : t('revealSecret', 'Reveal the secret')))
const typedLabel = computed(() => (showTyped.value ? t('hideTyped', 'Hide what you typed') : t('showTyped', 'Show what you typed')))
const placeholder = computed(() => (wasSet.value ? t('newValue', 'New value (unchanged if empty)') : props.help || ''))
</script>

<template>
  <div class="qd-schema-secret" :data-secret="isSet ? 'set' : 'empty'" :data-secret-editing="editing ? '' : undefined" :data-revealed="isRevealed ? '' : undefined">
    <!-- A set secret: a value, not a placeholder -->
    <div v-if="showsValue" class="qd-secret-value" data-secret-value :id="inputId" role="group" :aria-label="label || undefined">
      <i class="pi pi-lock qd-secret-lock" aria-hidden="true"></i>
      <code v-if="isRevealed" class="qd-secret-mask qd-secret-mask--revealed" data-secret-shown>{{ revealed }}</code>
      <code v-else-if="mask" class="qd-secret-mask" data-secret-mask>{{ mask }}</code>
      <span class="qd-secret-state">{{ t('set', 'set') }}</span>
      <button
        v-if="canReveal || isRevealed"
        type="button"
        class="qd-schema-secret-eye"
        :aria-label="revealLabel"
        :title="revealLabel"
        :data-eye="isRevealed ? 'hide' : 'reveal'"
        :disabled="pending"
        @click="isRevealed ? emit('hide') : emit('reveal')"
      >
        <i :class="pending ? 'pi pi-spin pi-spinner' : isRevealed ? 'pi pi-eye-slash' : 'pi pi-eye'" aria-hidden="true"></i>
      </button>
      <button v-if="!readOnly" type="button" class="qd-secret-action" data-secret-replace @click="replace">
        <i class="pi pi-pencil" aria-hidden="true"></i> {{ t('replace', 'Replace') }}
      </button>
    </div>

    <!-- The input: an empty secret, or « Replace » -->
    <div v-else class="qd-secret-edit">
      <div class="qd-secret-input-wrap">
        <InputText
          ref="inputEl"
          :id="inputId"
          :modelValue="typed"
          :type="showTyped ? 'text' : 'password'"
          :placeholder="placeholder"
          :aria-label="inputId ? undefined : label || undefined"
          :readonly="readOnly"
          :disabled="readOnly"
          autocomplete="new-password"
          spellcheck="false"
          class="qd-schema-secret-input"
          @update:modelValue="onInput"
        />
        <button v-if="typed" type="button" class="qd-schema-secret-eye" :aria-label="typedLabel" :title="typedLabel" data-eye="typed" @mousedown.prevent @click="showTyped = !showTyped">
          <i :class="showTyped ? 'pi pi-eye-slash' : 'pi pi-eye'" aria-hidden="true"></i>
        </button>
      </div>
      <button v-if="wasSet && editing" type="button" class="qd-secret-action" data-secret-cancel @click="cancel">
        <i class="pi pi-undo" aria-hidden="true"></i> {{ t('cancel', 'Cancel') }}
      </button>
    </div>
  </div>
  <small v-if="wasSet && editing && typed" class="qd-schema-form-help qd-secret-replaced" data-secret-replaced>{{ t('willReplace', 'Will replace the current secret') }}</small>
  <small v-if="(showsValue || (wasSet && editing)) && help" class="qd-schema-form-help">{{ help }}</small>
</template>
