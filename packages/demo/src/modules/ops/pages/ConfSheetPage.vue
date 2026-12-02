<script setup>
/**
 * ConfSheetPage — a config sheet edited through a form drawn from its schema
 * (#5645): typed fields, nested groups, secrets masked (the API keys show
 * their prefix), revealed one or all for 30 s, changes and problems marked.
 * A key with a change waiting for review carries an icon in every view (#5671).
 * A carrier's warehouse is suggested by the app, from its region (#5682).
 */
import { computed, ref } from 'vue'
import { usePageTitle, StructuredField } from '@quazardous/qdadm'
import '@quazardous/qdadm/editors/yaml'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import { useToast } from 'primevue/usetoast'

usePageTitle('Config sheet')

const secret = { type: 'string', format: 'password' }
const schema = {
  type: 'object',
  properties: {
    shop: {
      type: 'object',
      title: 'Shop',
      properties: {
        name: { type: 'string', title: 'Name', description: 'Shown on invoices' },
        support: { type: 'string', format: 'email', title: 'Support email' },
        maintenance: { type: 'boolean', title: 'Maintenance mode' },
        locales: { type: 'array', items: { type: 'string' }, title: 'Locales' },
      },
    },
    carrier: {
      type: 'object',
      title: 'Carriers',
      additionalProperties: {
        type: 'object',
        properties: {
          url: { type: 'string', format: 'uri', title: 'API URL' },
          login: { type: 'string', title: 'Login' },
          password: { ...secret, title: 'Password', description: 'Rotated every 90 days' },
          api_key: { ...secret, title: 'API key', 'x-label': 'api', 'x-placeholder': 'Rotated by the ops team; unchanged if empty' },
          region: { type: 'string', title: 'Region', 'x-suggestions': ['eu-west-1', 'eu-central-1', 'us-east-1'], examples: ['eu-west-1'] },
          warehouse: { type: 'string', title: 'Warehouse', description: 'Suggested from the region', 'x-suggest': 'warehouses' },
          timeout: { type: 'integer', minimum: 1, maximum: 120, title: 'Timeout', 'x-label': 's' },
          mode: { enum: ['live', 'sandbox'], title: 'Mode' },
        },
      },
    },
    notes: { type: 'string', format: 'textarea', title: 'Notes' },
  },
}

// What the server holds: the page only ever gets what revealSecret serves
const VAULT = {
  'carrier.dhl.password': 'dhl-Pa55word!',
  'carrier.dhl.api_key': 'sk_live_8f2a9c7140de',
  'carrier.ups.password': 'ups-0ther-pass',
  'carrier.ups.api_key': 'pk_test_93b1c0aa77',
}
const loaded = () => ({
  shop: { name: 'Demo shop', support: 'help@demo.test', maintenance: false, locales: ['fr', 'en'] },
  carrier: {
    dhl: { url: 'https://api.dhl.test', login: 'demo', password: VAULT['carrier.dhl.password'], api_key: VAULT['carrier.dhl.api_key'], region: 'eu-west-1', timeout: 30, mode: 'live' },
    ups: { url: 'https://ups.test/v2', login: 'demo-ups', password: VAULT['carrier.ups.password'], api_key: VAULT['carrier.ups.api_key'], region: 'us-east-1', timeout: 200, mode: 'sandbox' },
  },
  notes: 'Carrier keys are rotated by the ops team.',
})

const original = ref(loaded())
const sheet = ref(loaded())
const changed = ref([])
const log = ref([])
const allowed = ref(true)

const problems = computed(() => {
  const out = []
  for (const [name, c] of Object.entries(sheet.value.carrier ?? {})) {
    if (typeof c?.timeout === 'number' && c.timeout > 120) out.push({ path: `carrier.${name}.timeout`, message: 'At most 120 seconds' })
  }
  return out
})

// A field's slot by its dotted path
const expiresSlot = 'field-extra-carrier.dhl.password'

const secretMask = { 'carrier.*.api_key': 'api' }

// A change waiting for review: an icon on its key, in the form, the YAML text and its tree
const toast = useToast()
const decorations = [
  {
    path: 'carrier.ups.url',
    icon: 'pi pi-github',
    tooltip: 'PR open (1)',
    onClick: (path) => toast.add({ severity: 'info', summary: 'PR #128', detail: `Pending change on ${path.join('.')}`, life: 3000 }),
  },
]

// The app's source for `x-suggest` fields: a carrier's warehouses depend on its region, served after 300 ms (#5682)
const WAREHOUSES = {
  'eu-west-1': [{ value: 'dub-1', label: 'Dublin 1' }, { value: 'dub-2', label: 'Dublin 2 (cold)' }],
  'eu-central-1': [{ value: 'fra-1', label: 'Frankfurt 1' }],
  'us-east-1': [{ value: 'iad-1', label: 'Ashburn 1' }, { value: 'cmh-2', label: 'Columbus 2' }],
}
async function suggest(source, { path, document }) {
  await new Promise((r) => setTimeout(r, 300))
  if (source !== 'warehouses') return []
  const region = document?.carrier?.[path[1]]?.region
  // The browser's list narrows on what is typed (prefix); a real source would query with it
  return WAREHOUSES[region] ?? Object.values(WAREHOUSES).flat()
}

async function revealSecret(path) {
  await new Promise((r) => setTimeout(r, 300))
  return VAULT[path.join('.')] ?? ''
}

function onReveal({ paths }) {
  log.value = [`${new Date().toLocaleTimeString()} — revealed ${paths.join(', ')}`, ...log.value].slice(0, 5)
}

function reset() {
  original.value = loaded()
  sheet.value = loaded()
  changed.value = []
}
</script>

<template>
  <div class="conf-sheet-page" data-conf-sheet>
    <Card>
      <template #title>Config sheet</template>
      <template #content>
        <p class="hint">
          A form drawn from the sheet's JSON Schema. A set secret shows as its mask; the API keys show their prefix; « Replace »
          types a new one. With the right, the eye reveals one secret, or all of them, for 30 seconds. In the YAML face the
          editor hides the secrets too: leave one as it is to keep it; the gutter's eye writes it in place, editable. The GitHub icon marks a key with a change waiting for review, in every view. A carrier's warehouse is suggested from its region; in the YAML text, Ctrl+Space completes keys and values from the schema.
        </p>
        <div class="actions">
          <label class="toggle"><Checkbox v-model="allowed" binary input-id="may-reveal" /> May reveal secrets</label>
          <Button label="Reset the demo" icon="pi pi-refresh" severity="secondary" text size="small" @click="reset" />
        </div>
        <StructuredField
          v-model="sheet"
          format="yaml"
          :schema="schema"
          :original="original"
          :problems="problems"
          :secret-mask="secretMask"
          :can-reveal="allowed"
          :reveal-secret="revealSecret"
          :decorations="decorations"
          :suggest="suggest"
          reveal-all
          raw-height="24rem"
          @changed="(paths) => (changed = paths)"
          @reveal="onReveal"
        >
          <!-- A dotted slot name goes through a dynamic one: `#field-extra-carrier.dhl.password` reads its dots as modifiers -->
          <template #[expiresSlot]>
            <small class="expires" data-expires>Expires on 2027-02-28</small>
          </template>
        </StructuredField>
        <div class="status">
          <div data-changed-paths><strong>Changed:</strong> {{ changed.length ? changed.join(', ') : 'nothing' }}</div>
          <div data-reveal-log><strong>Reveal log:</strong> {{ log.length ? log.join(' · ') : 'none' }}</div>
        </div>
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
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.status {
  margin-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 0.85rem;
}

.expires {
  color: var(--p-text-muted-color);
}
</style>
