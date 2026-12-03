<script setup lang="ts">
/**
 * ActionButtons - Renders action buttons from useTableActions
 *
 * Props:
 * - actions: Array of action objects from getActions(row)
 *
 * Each action object should have:
 * - icon: PrimeVue icon class
 * - tooltip: Tooltip text
 * - severity: Button severity
 * - handler: Click handler function
 * - isDisabled: Boolean disabled state
 *
 * A native button per action (#5753), drawn with the widget library's Button
 * classes, not a QdButton > Button pair: a list of 100 rows with 7 actions
 * each mounted 1,400 components for them. The Button's styles are loaded by
 * the Buttons the app shell always mounts (AppLayout); a Button restyled
 * through `pt` or unstyled mode does not reach these.
 */
interface Action {
  name: string
  icon?: string
  tooltip?: string
  /** The button's accessible name: an icon alone has none (#5323) */
  ariaLabel?: string
  severity: string
  handler: () => void | Promise<void>
  isDisabled?: boolean
}

interface Props {
  actions: Action[]
}

defineProps<Props>()

/** The classes the Button gives a text, rounded, icon-only button of this severity */
function classesOf(action: Action): string[] {
  const c = ['p-button', 'p-component', 'p-button-icon-only', 'p-button-rounded', 'p-button-text']
  if (action.severity) c.push(`p-button-${action.severity}`)
  return c
}
</script>

<template>
  <div class="table-actions">
    <button
      v-for="action in actions"
      :key="action.name"
      type="button"
      :class="classesOf(action)"
      :disabled="action.isDisabled"
      :aria-label="action.ariaLabel ?? action.tooltip"
      :data-action="action.name"
      data-pc-name="button"
      :data-p-severity="action.severity || undefined"
      @click="action.handler"
      v-tooltip.top="action.tooltip"
    >
      <span v-if="action.icon" :class="['p-button-icon', action.icon]" data-pc-section="icon" aria-hidden="true"></span>
    </button>
  </div>
</template>

<!-- Styles in main.css: .table-actions -->
