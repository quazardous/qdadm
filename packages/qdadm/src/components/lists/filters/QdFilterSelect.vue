<script setup lang="ts">
/**
 * QdFilterSelect — a list's plain select filter, one value from its options,
 * each choice with its icon (#5578).
 *
 * A component of its own (#5753): drawn in ListPage's filter loop, its
 * #option and #value templates read the loop's filter, which makes Vue take
 * them for dynamic and repaint every select of the bar at each render of the
 * page. Here they read this component's props, and a select repaints only
 * when its own filter, value or state changes.
 */
import { computed } from 'vue'
import Select from 'primevue/select'
import type { FilterConfig } from '../../../composables/useListPage'

const props = defineProps<{
  filter: FilterConfig
  modelValue: unknown
  /** 'filter-default' (blue), 'filter-modified' (orange), or none */
  stateClass?: string
}>()
const emit = defineEmits<{ (e: 'update:modelValue', value: unknown): void }>()

interface Choice {
  label: string
  icon?: string
  [key: string]: unknown
}

const style = computed(() => ({ minWidth: String(props.filter.width || '160px') }))

function choiceLabel(option: unknown): string {
  if (option === null || option === undefined) return ''
  if (typeof option !== 'object') return String(option)
  const o = option as Record<string, unknown>
  return String(o[props.filter.optionLabel || 'label'] ?? o.label ?? '')
}

/** The chosen one's choice, for the field; none when nothing is chosen */
function chosenChoice(value: unknown): Choice | null {
  if (value === null || value === undefined || value === '') return null
  const key = props.filter.optionValue || 'value'
  for (const o of props.filter.options ?? []) {
    if (o === null || o === undefined) continue
    if (typeof o !== 'object') {
      if (String(o) === String(value)) return { label: String(o) }
    } else if (String((o as Record<string, unknown>)[key]) === String(value)) return o as Choice
  }
  // Not among them: the value itself, as the select showed it
  return { label: String(value) }
}
</script>

<template>
  <Select
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event)"
    :options="filter.options"
    :optionLabel="filter.optionLabel || 'label'"
    :optionValue="filter.optionValue || 'value'"
    :placeholder="filter.placeholder"
    :style="style"
    :class="stateClass"
  >
    <!-- A choice's icon (#5578), in the list and in the field -->
    <template #option="{ option }">
      <span class="qd-multi-filter-option">
        <i v-if="option?.icon" :class="option.icon" class="qd-filter-icon" aria-hidden="true"></i>
        <span>{{ choiceLabel(option) }}</span>
      </span>
    </template>
    <template #value="{ value, placeholder }">
      <span v-if="chosenChoice(value)" class="qd-multi-filter-option">
        <i v-if="chosenChoice(value)!.icon" :class="chosenChoice(value)!.icon" class="qd-filter-icon" aria-hidden="true"></i>
        <span>{{ choiceLabel(chosenChoice(value)) }}</span>
      </span>
      <span v-else>{{ placeholder }}</span>
    </template>
  </Select>
</template>
