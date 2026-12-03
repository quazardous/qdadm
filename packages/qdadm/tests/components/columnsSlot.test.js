/**
 * The page's own columns (#columns) and the row actions: each column once
 * (#5753 regression in 2.95.1: the actions column was counted twice when the
 * page's columns were drawn through a component of their own).
 *
 * Run: npm test
 */
import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { h } from 'vue'
import PrimeVue from 'primevue/config'
import Column from 'primevue/column'
import ListPage from '../../src/components/lists/ListPage.vue'

window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }))
vi.mock('vue-router', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useRoute: () => ({ name: 'task', params: {}, query: {}, meta: {}, path: '/tasks' }),
  RouterLink: { name: 'RouterLink', props: ['to'], template: '<a><slot /></a>' },
}))
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add: vi.fn() }) }))
vi.mock('primevue/useconfirm', () => ({ useConfirm: () => ({ require: vi.fn() }) }))

const ITEMS = [
  { id: 1, title: 'PHP error', type: 'php' },
  { id: 2, title: 'Late order', type: 'order' },
]
const getActions = () => [{ name: 'edit', icon: 'pi pi-pencil', tooltip: 'Edit', severity: 'info', handler: () => {} }]

/** A page as an app writes it, its own columns in #columns, under keyed ancestors (a v-if, a router view) */
function mountPage(list, band) {
  const Page = {
    components: { ListPage, Column },
    props: ['list'],
    template: `<ListPage v-bind="list">
      <template #columns>
        <Column field="title" header="Title" />
        <Column field="type" header="Type" />
      </template>
      ${band ? '<template #row-band="{ data }"><span class="band-text">{{ data.type }}</span></template>' : ''}
    </ListPage>`,
  }
  // Keyed ancestors: PrimeVue matches columns by an ancestor's key
  const Root = { render: () => h('div', { key: 0 }, [h(Page, { key: 0, list })]) }
  return mount(Root, { global: { plugins: [PrimeVue], directives: { tooltip: {} } }, attachTo: document.body })
}

describe("the page's own columns and the row actions, each once (#5753)", () => {
  for (const [name, extra, band] of [
    ['plain', {}, false],
    ['a band below', { rowBand: () => true }, true],
    ['a band above', { rowBand: () => true, rowBandPosition: 'above' }, true],
  ]) {
    it(name, async () => {
      const w = mountPage({ items: ITEMS, dataKey: 'id', getActions, ...extra }, band)
      await flushPromises()
      await flushPromises()
      expect(w.findAll('thead th').map((t) => t.text())).toEqual(['Title', 'Type', 'Actions'])
      const first = w.find('tbody tr:not(.p-datatable-row-group-header):not(.p-datatable-row-expansion)')
      expect(first.findAll('td').length).toBe(3)
      expect(first.findAll('.table-actions').length).toBe(1)
      w.unmount()
    })
  }
})
