<script setup lang="ts">
/**
 * QdListTree (#5639): a list's rows as a tree, drawn by ListPage when its list
 * has `tree`. PrimeVue's TreeTable, with the list's declared columns: the
 * first carries the toggle and, for a row cut on its path, the path's last
 * segment, the whole path in its tooltip. A path node has no cells and no
 * actions; collapsed, it shows the badge's count of the rows under it. A
 * group is one row that does not unfold, its members' count beside its name
 * and its badge always shown.
 *
 * Runtime props (#5469): an app's JavaScript build compiles qdadm's .vue.
 */
import { computed, type PropType } from 'vue'
import TreeTable from 'primevue/treetable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import ActionButtons from './ActionButtons.vue'
import SeverityTag from '../SeverityTag.vue'
import ShowDisplay from '../show/ShowDisplay.vue'
import { useI18n } from '../../i18n/useI18n'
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
  /** Extra props for the TreeTable */
  tableProps: { type: Object as PropType<Record<string, unknown>>, default: () => ({}) },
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

function onSort(event: unknown): void {
  const e = event as { sortField?: string | null; sortOrder?: number | null }
  emit('sort', { sortField: (e.sortField as string | null) ?? null, sortOrder: e.sortOrder ?? null })
}
</script>

<template>
  <TreeTable
    :value="tree.nodes"
    :expanded-keys="tree.expandedKeys"
    :loading="loading"
    lazy
    removable-sort
    :sort-field="sortField ?? undefined"
    :sort-order="sortOrder"
    class="qd-list-tree"
    data-list-tree
    v-bind="tableProps"
    @update:expanded-keys="tree.setExpanded($event as Record<string, boolean>)"
    @sort="onSort"
  >
    <Column v-if="first" :key="first.field" :field="first.field" :header="first.header" :sortable="!!first.sortable" :style="first.style" expander>
      <template #body="{ node }">
        <span class="qd-tree-cell" :title="(node as ListTreeNode).path" :data-tree-key="(node as ListTreeNode).key">
          <span v-if="(node as ListTreeNode).segment !== null" class="qd-tree-segment">{{ (node as ListTreeNode).segment }}</span>
          <span v-if="(node as ListTreeNode).group" class="qd-tree-members" :aria-label="tOr('core.list.members', '{count} members', { count: (node as ListTreeNode).members.length })" data-tree-members>· {{ (node as ListTreeNode).members.length }}</span>
          <slot v-else :name="`column-${first.field}`" :data="(node as ListTreeNode).data" :value="valueOf(node as ListTreeNode, first.field)" :node="node">
            <template v-if="first.body">{{ first.body((node as ListTreeNode).data) }}</template>
            <ShowDisplay v-else :field="((first.display ?? { name: first.field }) as never)" :value="(valueOf(node as ListTreeNode, first.field) as never)" />
          </slot>
          <Tag
            v-if="tree.badge && (node as ListTreeNode).badge > 0 && ((node as ListTreeNode).group || (!isOpen(node as ListTreeNode) && !(node as ListTreeNode).leaf))"
            :value="String((node as ListTreeNode).badge)"
            :severity="tree.badge.severity"
            class="qd-tree-badge"
            :title="badgeLabel(node as ListTreeNode)"
            data-tree-badge
          />
        </span>
      </template>
    </Column>
    <Column v-for="col in rest" :key="col.field" :field="col.field" :header="col.header" :sortable="!!col.sortable" :style="col.style">
      <template #body="{ node }">
        <template v-if="(node as ListTreeNode).row !== null">
          <slot :name="`column-${col.field}`" :data="(node as ListTreeNode).data" :value="valueOf(node as ListTreeNode, col.field)" :node="node">
            <template v-if="col.body">{{ col.body((node as ListTreeNode).data) }}</template>
            <SeverityTag v-else-if="col.display?.severity" :entity="col.display.entity" :field="col.field" :value="(valueOf(node as ListTreeNode, col.field) as never)" />
            <ShowDisplay v-else :field="((col.display ?? { name: col.field }) as never)" :value="(valueOf(node as ListTreeNode, col.field) as never)" />
          </slot>
        </template>
      </template>
    </Column>
    <Column v-if="getActions" :header="tOr('core.table.actions', 'Actions')" :style="{ width: actionsWidth }">
      <template #body="{ node }">
        <ActionButtons v-if="(node as ListTreeNode).row !== null" :actions="getActions((node as ListTreeNode).row, node)" />
      </template>
    </Column>
  </TreeTable>
</template>
