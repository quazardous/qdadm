<script setup lang="ts">
/**
 * A secret field of QdSchemaForm (#5645): QdSecretInput, wired to the form's
 * value, masks and reveal state.
 *
 * Runtime props (#5469): an app's JavaScript build compiles qdadm's .vue.
 */
import { computed, type PropType } from 'vue'
import QdSecretInput from './QdSecretInput.vue'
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
</script>

<template>
  <QdSecretInput
    :value="value"
    :input-id="inputId"
    :mask="ctx.mask(path, value)"
    :help="help"
    :label="label"
    :can-reveal="ctx.canReveal()"
    :revealed="ctx.revealed()[key]"
    :pending="ctx.pending().has(key)"
    :read-only="ctx.readOnly()"
    @update="(v: unknown) => ctx.update(path, v)"
    @reveal="ctx.reveal(path)"
    @hide="ctx.hide(path)"
  />
</template>
