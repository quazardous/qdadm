/**
 * The table repaints for its own inputs only (#5753): a filter's options
 * arriving, or the filter values, repaint the filter bar, not the table and
 * every one of its rows.
 *
 * A row's actions are read when its cells are drawn, so the number of
 * getActions calls counts the rows drawn again.
 *
 * Run: npm test
 */
import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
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
  { id: 3, title: 'Plain one', type: 'plain' },
]
const columns = [{ name: 'title', label: 'Title' }, { name: 'type', label: 'Type' }]
const filters = (options) => [{ name: 'type', placeholder: 'Type', options }]

/**
 * Mounted from a page's template, as an app does: its slots are compiled, so
 * Vue knows them stable (slots handed to mount() are not)
 */
function mountList(props = {}, band = false) {
  const getActions = vi.fn(() => [{ name: 'edit', icon: 'pi pi-pencil', tooltip: 'Edit', severity: 'info', handler: () => {} }])
  const own = band === 'columns' ? `<template #columns><Column field="title" header="Title" /><Column field="type" header="Type" /></template>` : ''
  const Page = {
    components: { ListPage, Column },
    props: ['list'],
    template: band === true
      ? `<ListPage v-bind="list"><template #row-band="{ data }"><span class="band-text">{{ data.type }}</span></template></ListPage>`
      : `<ListPage v-bind="list">${own}</ListPage>`,
  }
  const list = { items: ITEMS, columns, dataKey: 'id', getActions, filters: filters([]), filterValues: { type: null }, ...props }
  const w = mount(Page, {
    props: { list },
    global: { plugins: [PrimeVue], directives: { tooltip: {} } },
    attachTo: document.body,
  })
  const set = (more) => w.setProps({ list: { ...w.props('list'), ...more } })
  return { w, getActions, set }
}

const OPTIONS = [{ label: 'PHP', value: 'php' }, { label: 'Order', value: 'order' }]

describe('the table repaints for its own inputs only (#5753)', () => {
  for (const [name, props, band] of [
    ['no band', {}, false],
    ['a band below', { rowBand: (r) => r.type !== 'plain' }, true],
    ['a band above', { rowBand: (r) => r.type !== 'plain', rowBandPosition: 'above' }, true],
    ["the page's own #columns", {}, 'columns'],
  ]) {
    it(`${name}: a filter's options arriving leaves the rows alone; new rows draw them`, async () => {
      const { w, getActions, set } = mountList(props, band)
      await flushPromises()
      const drawn = getActions.mock.calls.length
      expect(drawn).toBeGreaterThanOrEqual(ITEMS.length)
      const table = w.findComponent({ name: 'DataTable' }).vm.$
      let repaints = 0
      table.bu = [...(table.bu ?? []), () => repaints++]

      await set({ filters: filters(OPTIONS) })
      await set({ filterValues: { type: null } })
      await set({ loading: false, searchQuery: '' })
      await flushPromises()
      expect(repaints).toBe(0)
      expect(getActions.mock.calls.length).toBe(drawn)

      await set({ items: [...ITEMS, { id: 4, title: 'New one', type: 'php' }] })
      await flushPromises()
      expect(repaints).toBeGreaterThan(0)
      expect(getActions.mock.calls.length).toBeGreaterThan(drawn)
      w.unmount()
    })
  }

  it('a page that groups its own rows by subheader gets no empty header row from the band slot', async () => {
    const { w } = mountList({ tableProps: { rowGroupMode: 'subheader', groupRowsBy: 'type' } })
    await flushPromises()
    const headers = w.findAll('tr.p-datatable-row-group-header')
    for (const h of headers) expect(h.attributes('style') ?? '').toContain('display: none')
    w.unmount()
  })
})
