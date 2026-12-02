<script setup>
/**
 * YamlConfigPlayground — a live YAML configuration, edited end to end (#4303).
 */
import { ref } from 'vue'
import { usePageTitle } from '@quazardous/qdadm'
import { YamlConfigEditor } from '@quazardous/qdadm/editors/yaml'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import { useToast } from 'primevue/usetoast'
import { fakeYamlAdapter, someoneElseSaves, resetYamlConfig } from '../fakeYamlConfig'

usePageTitle('YAML config')

const editor = ref(null)
const key = ref(0)
// Offer only the form and the text (#4414); a broken text still shows the text view
const formAndText = ref(false)

// The app's marks on keys (#5673): a change waiting for review, a deprecated key; in every view
const toast = useToast()
const decorations = [
  {
    path: ['filters', 'paris', 'min_stock'],
    icon: 'pi pi-github',
    tooltip: 'PR open (1)',
    onClick: (path) => toast.add({ severity: 'info', summary: 'PR #212', detail: `Pending change on ${path.join('.')}`, life: 3000 }),
  },
  { path: ['filters', 'lyon', 'legacy_feed'], icon: 'pi pi-exclamation-triangle', severity: 'warn', tooltip: 'Deprecated: drop it after the migration' },
]

// The app's source for `x-suggest` fields (#5682): a store's suppliers depend on its channel, served after 300 ms
const SUPPLIERS = {
  web: [{ value: 'dropship-eu', label: 'Dropship EU' }, { value: 'acme-web', label: 'Acme (web)' }],
  store: [{ value: 'acme-depot', label: 'Acme depot' }, { value: 'local-coop', label: 'Local co-op' }],
}
async function suggest(source, { path, document }) {
  await new Promise((r) => setTimeout(r, 300))
  if (source !== 'suppliers') return []
  const channel = document?.filters?.[path[1]]?.channel
  return channel === 'both' || !SUPPLIERS[channel] ? Object.values(SUPPLIERS).flat() : SUPPLIERS[channel]
}

function reset() {
  resetYamlConfig()
  key.value++
}
</script>

<template>
  <div class="yaml-config-playground">
    <Card>
      <template #title>Availability filters</template>
      <template #content>
        <p class="hint">
          Edit in the form, the tree or the text: comments and formatting stay as written. Saving runs the server's check
          (a store channel needs a SKU), shows the diff and asks for a reason. The history keeps every save. The icons
          mark a key with a change waiting for review and a deprecated one. A store's supplier is suggested from its
          channel; in the text, Ctrl+Space completes keys and values from the schema.
        </p>
        <div class="actions">
          <Button label="Someone else saves" icon="pi pi-user-edit" severity="secondary" outlined size="small" @click="someoneElseSaves" />
          <Button label="Reset the demo" icon="pi pi-refresh" severity="secondary" text size="small" @click="reset" />
          <label class="toggle"><Checkbox v-model="formAndText" binary input-id="form-and-text" /> Form and text only</label>
        </div>
        <YamlConfigEditor :key="key" ref="editor" :adapter="fakeYamlAdapter" :modes="formAndText ? ['form', 'text'] : undefined" :decorations="decorations" :suggest="suggest" height="30rem" />
      </template>
    </Card>
  </div>
</template>

<style scoped>
.hint {
  margin-top: 0;
  color: var(--p-text-muted-color);
}

.actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}
.toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.875rem;
}
</style>
