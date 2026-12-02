<script setup lang="ts">
/**
 * QdFieldDecorations (#5671): the app's icons after a field's label in
 * QdSchemaForm, as vanilla-yamleditor draws them in its views: a class icon,
 * an element of the app's, or a short text; its tooltip; a button when it has
 * `onClick`, whose click goes no further (no group folding).
 *
 * Runtime props (#5469): an app's JavaScript build compiles qdadm's .vue.
 */
import { onMounted, ref, watch, type PropType } from 'vue'
import type { FieldDecoration, ValuePath } from './schemaForm'

const props = defineProps({
  decorations: { type: Array as PropType<FieldDecoration[]>, required: true },
  path: { type: Array as PropType<ValuePath>, required: true },
})

const hosts = ref<(HTMLElement | null)[]>([])

/** An icon made by the app: its element, put in place */
function mountElements(): void {
  props.decorations.forEach((d, i) => {
    const host = hosts.value[i]
    if (!host || typeof d.icon !== 'function') return
    host.replaceChildren(d.icon(d))
  })
}
onMounted(mountElements)
watch(() => props.decorations, () => queueMicrotask(mountElements))

const textOf = (d: FieldDecoration): string | null => d.text ?? (d.icon ? null : '●')

function onClick(d: FieldDecoration, event: Event): void {
  event.preventDefault()
  event.stopPropagation()
  d.onClick?.(props.path)
}
</script>

<template>
  <span class="qd-field-decos" data-decorations>
    <component
      :is="d.onClick ? 'button' : 'span'"
      v-for="(d, i) in decorations"
      :key="i"
      :type="d.onClick ? 'button' : undefined"
      :class="['qd-field-deco', `qd-field-deco-${d.severity ?? 'info'}`]"
      :title="d.tooltip"
      :aria-label="d.tooltip"
      data-decoration
      @click="d.onClick ? onClick(d, $event) : undefined"
    >
      <span v-if="typeof d.icon === 'function'" :ref="(el) => (hosts[i] = el as HTMLElement | null)" class="qd-field-deco-el"></span>
      <i v-else-if="d.icon" :class="d.icon" aria-hidden="true"></i>
      <span v-if="textOf(d)" class="qd-field-deco-text">{{ textOf(d) }}</span>
    </component>
  </span>
</template>
