<script setup>
/**
 * Config keys (#5639): a list drawn as a tree. The keys are cut on their dots;
 * the branches holding a drifting key open, and a collapsed branch counts its
 * drifting keys. A filter or a search keeps the ancestors of what it finds.
 * A carrier is a group: one row for its credentials, edited together.
 */
import { useListPage, ListPage } from '@quazardous/qdadm'
import Tag from 'primevue/tag'
import { useToast } from 'primevue/usetoast'

const toast = useToast()

const list = useListPage({
  entity: 'confKeys',
  tree: {
    path: 'key',
    expandWhen: (row) => row.drift,
    badge: { when: (row) => row.drift, severity: 'warn', label: '{count} drifting' },
    // A carrier's credentials are one row: carrier.dhl has its own row, carrier.ups not
    groupWhen: (node) => node.row?.group === true || /^carrier\.[^.]+$/.test(node.path),
  },
})
list.addColumn('key', { header: 'Key' })
list.addColumn('source', { header: 'Source' })
list.addColumn('value', { header: 'Value' })
list.addColumn('rotation', { header: 'Rotation' })
list.addColumn('drift', { header: 'Drift' })
list.addFilter('source', {
  placeholder: 'All sources',
  options: [
    { label: 'All sources', value: null },
    { label: 'YAML', value: 'yaml' },
    { label: 'Environment', value: 'env' },
    { label: 'Vault', value: 'vault' },
  ],
})
list.addAction('members', {
  icon: 'pi pi-pencil',
  tooltip: 'Edit the group',
  visible: (row) => row.group === true || Array.isArray(row.members),
  onClick: (row, node) => toast.add({ severity: 'info', summary: node.path, detail: node.members.map((m) => m.key.split('.').pop()).join(', '), life: 4000 }),
})
list.addAction('copy', {
  icon: 'pi pi-copy',
  tooltip: 'Copy the key',
  onClick: (row) => navigator.clipboard?.writeText(row.key),
})
</script>

<template>
  <ListPage v-bind="list.props.value" v-on="list.events">
    <template #column-value="{ data, node }">
      <span v-if="node?.group" class="conf-members">{{ node.members.length }} fields, {{ node.members.filter((m) => m.secret).length }} secret</span>
      <code v-else :class="{ 'conf-secret': data.secret }">{{ data.value }}</code>
    </template>
    <template #column-drift="{ data, node }">
      <Tag v-if="data.drift || node?.members?.some((m) => m.drift)" value="drifts" severity="warn" />
      <span v-else></span>
    </template>
  </ListPage>
</template>

<style scoped>
.conf-members {
  color: var(--p-text-muted-color);
}
.conf-secret {
  letter-spacing: 0.1em;
  color: var(--p-text-muted-color);
}
</style>
