<script setup>
/**
 * Log rules (#5587): YamlConfigEditor with its « Builder » view, the whole
 * document built from its JSON Schema: two sections (preprocessing, rules),
 * fields by type, a key table, an all / any tree, and one widget of the
 * page's own (`x-widget: regex`). qdadm knows none of these keys.
 */
import { ref } from 'vue'
import { PageLayout, QdButton } from '@quazardous/qdadm'
import { YamlConfigEditor } from '@quazardous/qdadm/editors/yaml'
import { fakeLogRulesAdapter, resetLogRules } from '../fakeLogRules'
import RegexField from './RegexField.vue'

const key = ref(0)
const builder = { handlers: { regex: RegexField } }
// Secrets (#5649): the API keys show their prefix; the page plays the server that serves a value to whoever may see it
const secretMask = { 'preprocess[*].alert_token': 'api' }
const mayReveal = ref(true)
const revealLog = ref([])
async function revealSecret(path) {
  await new Promise((r) => setTimeout(r, 200))
  return path.at(-1) === 'alert_token' ? 'whk_live_7f3a91c2d8e4' : ''
}
const onReveal = (path) => (revealLog.value = [`${new Date().toLocaleTimeString()} — ${path.join('.')}`, ...revealLog.value].slice(0, 5))
function reset() {
  resetLogRules()
  key.value++
}
</script>

<template>
  <PageLayout title="Log rules">
    <p class="lead">
      The « Builder » view reads the document's structure from its JSON Schema: each list is a section, each item a card,
      each field drawn by its type. The regular expression is a widget of this page, named by the schema
      (<code>x-widget: regex</code>). Every click is a patch of the YAML: the comments stay.
    </p>
    <label class="may-reveal"><input v-model="mayReveal" type="checkbox" data-may-reveal /> May reveal secrets</label>
    <YamlConfigEditor
      :key="key"
      :adapter="fakeLogRulesAdapter"
      :builder="builder"
      :secret-mask="secretMask"
      :can-reveal="mayReveal"
      :reveal-secret="revealSecret"
      height="32rem"
      @reveal="onReveal"
    />
    <p class="reveal-log" data-reveal-log>Reveal log: {{ revealLog.length ? revealLog.join(' · ') : 'none' }}</p>
    <QdButton label="Reset the demo document" icon="pi pi-refresh" severity="secondary" text size="small" @click="reset" />
  </PageLayout>
</template>

<style scoped>
.lead { margin: 0 0 1rem; max-width: 60rem; }
.may-reveal { display: inline-flex; gap: 0.4rem; align-items: center; margin-bottom: 0.5rem; }
.reveal-log { font-size: 0.85rem; color: var(--p-text-muted-color); }
</style>
