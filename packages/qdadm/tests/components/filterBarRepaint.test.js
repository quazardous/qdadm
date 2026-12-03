/**
 * The filter bar repaints a filter for its own changes only (#5753): a
 * filter's options arriving, or another filter's value, leave the other
 * selects alone.
 *
 * Run: npm test
 */
import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import ListPage from '../../src/components/lists/ListPage.vue'
import QdFilterSelect from '../../src/components/lists/filters/QdFilterSelect.vue'

window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }))
vi.mock('vue-router', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useRoute: () => ({ name: 'task', params: {}, query: {}, meta: {}, path: '/tasks' }),
  RouterLink: { name: 'RouterLink', props: ['to'], template: '<a><slot /></a>' },
}))
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add: vi.fn() }) }))
vi.mock('primevue/useconfirm', () => ({ useConfirm: () => ({ require: vi.fn() }) }))

const ITEMS = [{ id: 1, title: 'PHP error', type: 'php', owner: 'ann' }]
const columns = [{ name: 'title', label: 'Title' }]
const TYPE = { name: 'type', placeholder: 'Type', options: [{ label: 'PHP', value: 'php', icon: 'pi pi-code' }] }
const OWNER = { name: 'owner', placeholder: 'Owner', options: [] }

function mountList(list) {
  const Page = { components: { ListPage }, props: ['list'], template: `<ListPage v-bind="list" />` }
  const w = mount(Page, { props: { list }, global: { plugins: [PrimeVue], directives: { tooltip: {} } }, attachTo: document.body })
  const set = (more) => w.setProps({ list: { ...w.props('list'), ...more } })
  return { w, set }
}

/** Counts the repaints of each select of the bar, by filter */
function countRepaints(w) {
  const counts = {}
  for (const c of w.findAllComponents(QdFilterSelect)) {
    const name = c.props('filter').name
    const select = c.findComponent({ name: 'Select' }).vm.$
    counts[name] = 0
    select.bu = [...(select.bu ?? []), () => counts[name]++]
  }
  return counts
}

describe('the filter bar repaints a filter for its own changes only (#5753)', () => {
  it("another filter's options arriving leave a select alone", async () => {
    const { w, set } = mountList({ items: ITEMS, columns, dataKey: 'id', filters: [TYPE, OWNER], filterValues: { type: null, owner: null } })
    await flushPromises()
    const counts = countRepaints(w)
    await set({ filters: [TYPE, { ...OWNER, options: [{ label: 'Ann', value: 'ann' }] }] })
    await set({ loading: true })
    await set({ loading: false })
    await flushPromises()
    expect(counts.type).toBe(0)
    expect(counts.owner).toBeGreaterThan(0)
    w.unmount()
  })

  it('a value chosen repaints its own select, and keeps the icon of the choice in the field', async () => {
    const { w, set } = mountList({ items: ITEMS, columns, dataKey: 'id', filters: [TYPE, OWNER], filterValues: { type: null, owner: null } })
    await flushPromises()
    const counts = countRepaints(w)
    await set({ filterValues: { type: 'php', owner: null } })
    await flushPromises()
    expect(counts.type).toBeGreaterThan(0)
    expect(counts.owner).toBe(0)
    const field = w.findAllComponents(QdFilterSelect)[0]
    expect(field.find('.qd-filter-icon.pi-code').exists()).toBe(true)
    expect(field.text()).toContain('PHP')
    w.unmount()
  })

  it('choosing in a select hands the value to the list', async () => {
    const { w } = mountList({ items: ITEMS, columns, dataKey: 'id', filters: [TYPE], filterValues: { type: null } })
    await flushPromises()
    w.findComponent(QdFilterSelect).vm.$emit('update:modelValue', 'php')
    await flushPromises()
    const lp = w.findComponent(ListPage)
    expect(lp.emitted('update:filterValues').at(-1)[0]).toEqual({ type: 'php' })
    w.unmount()
  })
})
