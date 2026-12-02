<script setup lang="ts">
/**
 * QdListTree (#5639): a list's rows as a tree, drawn by ListPage when its list
 * has `tree`. A plain table over the open nodes (#5672): no component per
 * cell, so a few hundred rows draw at once. The list's declared columns: the
 * first carries the toggle and, for a row cut on its path, the path's last
 * segment, the whole path in its tooltip. A path node has no cells and no
 * actions; collapsed, it shows the badge's count of the rows under it. A
 * group is one row that does not unfold, its members' count beside its name
 * and its badge always shown.
 *
 * Runtime props (#5469): an app's JavaScript build compiles qdadm's .vue.
 */
import { computed, type PropType } from 'vue'
import Tag from 'primevue/tag'
import SeverityTag from '../SeverityTag.vue'
import ShowDisplay from '../show/ShowDisplay.vue'
import { useI18n } from '../../i18n/useI18n'
import { getEmptyPlaceholder } from '../../utils/formatters'
import type { ListTreeView, ListTreeNode } from '../../composables/useListPage.tree'
import type { ColumnConfig, ResolvedAction } from '../../composables/useListPage'

type TreeColumn = ColumnConfig & { display?: Record<string, unknown> & { severity?: boolean; entity?: string } }

const props = defineProps({
  tree: { type: Object as PropType<ListTreeView>, required: true },
  columns: { type: Array as PropType<TreeColumn[]>, default: () => [] },
  loading: { type: Boolean, default: false },
  sortField: { type: String as PropType<string | null>, default: null },
  sortOrder: { type: Number, default: 1 },
  getActions: { type: Function as unknown as PropType<((row: unknown, node?: unknown) => ResolvedAction[]) | null>, default: null },
  actionsWidth: { type: String, default: '120px' },
})
const emit = defineEmits<{
  (e: 'sort', event: { sortField: string | null; sortOrder: number | null }): void
}>()
const { tOr } = useI18n()

const first = computed(() => props.columns[0] ?? null)
const rest = computed(() => props.columns.slice(1))
const isOpen = (node: ListTreeNode): boolean => !!props.tree.expandedKeys[node.key]
const badgeLabel = (node: ListTreeNode): string | undefined => props.tree.badge?.label?.replace('{count}', String(node.badge)) ?? undefined
const valueOf = (node: ListTreeNode, field: string): unknown => (node.data as Record<string, unknown>)[field]
const showBadge = (node: ListTreeNode): boolean => !!props.tree.badge && node.badge > 0 && (node.group || (!isOpen(node) && !node.leaf))

/**
 * A cell's text when it is plain text (no type, no render): drawn as ShowDisplay
 * draws it, without a component per cell (#5672); null: ShowDisplay draws it
 */
function plainText(col: TreeColumn, value: unknown): { text: string; empty: boolean } | null {
  const display = (col.display ?? {}) as Record<string, unknown>
  if (display.render || (display.type && display.type !== 'text')) return null
  if (value === null || value === undefined || value === '') return { text: (display.emptyText as string | undefined) ?? getEmptyPlaceholder(), empty: true }
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return { text: String(value), empty: false }
  return null
}
const cellText = (node: ListTreeNode, col: TreeColumn) => plainText(col, valueOf(node, col.field))

/** The nodes drawn: the roots, and the children of each open node, in order */
const visible = computed(() => {
  const out: ListTreeNode[] = []
  const open = props.tree.expandedKeys
  const walk = (nodes: ListTreeNode[]): void => {
    for (const node of nodes) {
      out.push(node)
      if (node.children.length && open[node.key]) walk(node.children)
    }
  }
  walk(props.tree.nodes)
  return out
})

function toggle(node: ListTreeNode): void {
  const keys = { ...props.tree.expandedKeys }
  if (keys[node.key]) delete keys[node.key]
  else keys[node.key] = true
  props.tree.setExpanded(keys)
}

// A sortable header cycles ascending, descending, unsorted
function sortOf(field: string): number {
  return props.sortField === field ? props.sortOrder : 0
}
function onSort(col: TreeColumn): void {
  if (!col.sortable) return
  const now = sortOf(col.field)
  if (now === 1) emit('sort', { sortField: col.field, sortOrder: -1 })
  else if (now === -1) emit('sort', { sortField: null, sortOrder: null })
  else emit('sort', { sortField: col.field, sortOrder: 1 })
}
const sortIcon = (field: string): string => (sortOf(field) === 1 ? 'pi pi-sort-amount-up-alt' : sortOf(field) === -1 ? 'pi pi-sort-amount-down' : 'pi pi-sort-alt')
const ariaSort = (col: TreeColumn): 'ascending' | 'descending' | 'none' | undefined =>
  !col.sortable ? undefined : sortOf(col.field) === 1 ? 'ascending' : sortOf(col.field) === -1 ? 'descending' : 'none'
</script>

<template>
  <div class="qd-list-tree" :class="{ 'qd-list-tree-loading': loading }" data-list-tree>
    <div v-if="loading" class="qd-list-tree-mask" aria-hidden="true"><i class="pi pi-spinner pi-spin"></i></div>
    <table class="qd-list-tree-table" role="treegrid" :aria-busy="loading || undefined">
      <thead>
        <tr>
          <th
            v-for="col in columns"
            :key="col.field"
            :style="col.style"
            :class="{ 'qd-tree-sortable': col.sortable, 'qd-tree-sorted': sortOf(col.field) !== 0 }"
            :aria-sort="ariaSort(col)"
            :tabindex="col.sortable ? 0 : undefined"
            @click="onSort(col)"
            @keydown.enter.prevent="onSort(col)"
            @keydown.space.prevent="onSort(col)"
          >
            <span class="qd-tree-header">
              {{ col.header }}
              <i v-if="col.sortable" :class="sortIcon(col.field)" class="qd-tree-sort-icon" aria-hidden="true"></i>
            </span>
          </th>
          <th v-if="getActions" :style="{ width: actionsWidth }">{{ tOr('core.table.actions', 'Actions') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="node in visible"
          :key="node.key"
          :class="node.styleClass"
          role="row"
          :aria-level="node.depth + 1"
          :aria-expanded="node.leaf ? undefined : isOpen(node)"
        >
          <td v-if="first" :style="first.style">
            <span class="qd-tree-cell" :style="{ paddingInlineStart: `${node.depth * 1.25}rem` }" :title="node.path" :data-tree-key="node.key">
              <button
                v-if="!node.leaf"
                type="button"
                class="qd-tree-toggle"
                :aria-label="isOpen(node) ? tOr('core.list.collapse', 'Collapse') : tOr('core.list.expand', 'Expand')"
                :aria-expanded="isOpen(node)"
                data-tree-toggle
                @click.stop="toggle(node)"
              >
                <i :class="isOpen(node) ? 'pi pi-chevron-down' : 'pi pi-chevron-right'" aria-hidden="true"></i>
              </button>
              <span v-else class="qd-tree-toggle-space" aria-hidden="true"></span>
              <span v-if="node.segment !== null" class="qd-tree-segment">{{ node.segment }}</span>
              <span v-if="node.group" class="qd-tree-members" :aria-label="tOr('core.list.members', '{count} members', { count: node.members.length })" data-tree-members>· {{ node.members.length }}</span>
              <slot v-else :name="`column-${first.field}`" :data="node.data" :value="valueOf(node, first.field)" :node="node">
                <!-- A node cut on its path shows its segment: the cell's own value only for nested rows -->
                <template v-if="node.segment !== null"></template>
                <template v-else-if="first.body">{{ first.body(node.data) }}</template>
                <span v-else-if="cellText(node, first)" :class="['show-display', cellText(node, first)!.empty ? 'show-display--empty' : 'show-display--text']">{{ cellText(node, first)!.text }}</span>
                <ShowDisplay v-else :field="((first.display ?? { name: first.field }) as never)" :value="(valueOf(node, first.field) as never)" />
              </slot>
              <Tag v-if="showBadge(node)" :value="String(node.badge)" :severity="tree.badge!.severity" class="qd-tree-badge" :title="badgeLabel(node)" data-tree-badge />
            </span>
          </td>
          <td v-for="col in rest" :key="col.field" :style="col.style">
            <template v-if="node.row !== null">
              <slot :name="`column-${col.field}`" :data="node.data" :value="valueOf(node, col.field)" :node="node">
                <template v-if="col.body">{{ col.body(node.data) }}</template>
                <SeverityTag v-else-if="col.display?.severity" :entity="col.display.entity" :field="col.field" :value="(valueOf(node, col.field) as never)" />
                <span v-else-if="cellText(node, col)" :class="['show-display', cellText(node, col)!.empty ? 'show-display--empty' : 'show-display--text']">{{ cellText(node, col)!.text }}</span>
                <ShowDisplay v-else :field="((col.display ?? { name: col.field }) as never)" :value="(valueOf(node, col.field) as never)" />
              </slot>
            </template>
          </td>
          <td v-if="getActions">
            <!-- Plain buttons, PrimeVue's look, the tooltip as their title: no component per row (#5672) -->
            <span v-if="node.row !== null" class="table-actions">
              <button
                v-for="action in getActions(node.row, node)"
                :key="action.name"
                type="button"
                :class="['p-button', 'p-component', 'p-button-icon-only', 'p-button-rounded', 'p-button-text', action.severity ? `p-button-${action.severity}` : '']"
                :disabled="action.isDisabled"
                :aria-label="action.ariaLabel ?? action.tooltip"
                :title="action.tooltip"
                :data-action="action.name"
                @click="action.handler"
              >
                <span :class="['p-button-icon', action.icon]" aria-hidden="true"></span>
              </button>
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
