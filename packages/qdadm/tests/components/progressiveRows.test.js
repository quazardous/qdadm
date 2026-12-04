/**
 * A long page draws its rows in lots (#5757): the first lot at once, the rest
 * after each paint, every row in the end; the selection reads the whole page.
 *
 * Run: npm test
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import PrimeVue from 'primevue/config'
import ListPage from '../../src/components/lists/ListPage.vue'

window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }))
vi.mock('vue-router', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useRoute: () => ({ name: 'task', params: {}, query: {}, meta: {}, path: '/tasks' }),
  RouterLink: { name: 'RouterLink', props: ['to'], template: '<a><slot /></a>' },
}))
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add: vi.fn() }) }))
vi.mock('primevue/useconfirm', () => ({ useConfirm: () => ({ require: vi.fn() }) }))

const rowsOf = (n, from = 1) => Array.from({ length: n }, (_, i) => ({ id: from + i, title: `Task ${from + i}`, type: i % 2 ? 'php' : 'plain' }))
const columns = [{ name: 'title', label: 'Title' }]

function mountList(props = {}, band = false) {
  const Page = {
    components: { ListPage },
    props: ['list'],
    template: band
      ? `<ListPage v-bind="list"><template #row-band="{ data }"><span class="band-text">{{ data.title }}</span></template></ListPage>`
      : `<ListPage v-bind="list" />`,
  }
  const list = { items: rowsOf(100), columns, dataKey: 'id', lazy: true, rows: 100, totalRecords: 100, ...props }
  const w = mount(Page, { props: { list }, global: { plugins: [PrimeVue], directives: { tooltip: {} } }, attachTo: document.body })
  const set = (more) => w.setProps({ list: { ...w.props('list'), ...more } })
  return { w, set }
}
const bodyRows = (w) => w.findAll('tbody tr[data-p-index]').length || w.findAll('tbody tr').filter((tr) => !tr.classes().some((c) => /empty|expansion|row-group/.test(c))).length
const titles = (w) => w.findAll('tbody td').map((td) => td.text()).filter((t) => t.startsWith('Task'))
/** One lot: the frame, then the task after it */
async function lot() {
  vi.advanceTimersByTime(20)
  await nextTick()
  await nextTick()
}

afterEach(() => vi.useRealTimers())

describe('a long page draws its rows in lots (#5757)', () => {
  it('the first 20 at once, then 20 more per lot, all 100 in the end', async () => {
    vi.useFakeTimers()
    const { w } = mountList()
    await nextTick()
    expect(titles(w).length).toBe(20)
    expect(w.find('[data-rows-pending]').exists()).toBe(true)
    await lot()
    expect(titles(w).length).toBe(40)
    for (let i = 0; i < 5; i++) await lot()
    expect(titles(w).length).toBe(100)
    expect(titles(w).at(-1)).toBe('Task 100')
    expect(w.find('[data-rows-pending]').exists()).toBe(false)
    w.unmount()
  })

  it('30 rows or fewer, or progressiveRows: false, draw at once', async () => {
    vi.useFakeTimers()
    const small = mountList({ items: rowsOf(30) })
    await nextTick()
    expect(titles(small.w).length).toBe(30)
    small.w.unmount()
    const off = mountList({ progressiveRows: false })
    await nextTick()
    expect(titles(off.w).length).toBe(100)
    off.w.unmount()
  })

  it('a table that pages its rows itself (not lazy) gets them all', async () => {
    vi.useFakeTimers()
    const { w } = mountList({ lazy: false, paginator: false })
    await nextTick()
    expect(titles(w).length).toBe(100)
    w.unmount()
  })

  it('new rows cancel the lots left and start over; the same rows on top stay drawn', async () => {
    vi.useFakeTimers()
    const { w, set } = mountList()
    await nextTick()
    await lot()
    expect(titles(w).length).toBe(40)
    await set({ items: rowsOf(100, 101) })
    await nextTick()
    expect(titles(w).length).toBe(20)
    expect(titles(w)[0]).toBe('Task 101')
    for (let i = 0; i < 4; i++) await lot()
    expect(titles(w).length).toBe(100)
    // A refresh: new objects, the same rows on top, all drawn already
    await set({ items: rowsOf(100, 101).map((r) => ({ ...r })) })
    await nextTick()
    expect(titles(w).length).toBe(100)
    w.unmount()
  })

  it('the header checkbox selects every row of the page while lots remain', async () => {
    vi.useFakeTimers()
    const items = rowsOf(100)
    const { w, set } = mountList({ items, selectable: true, selected: [] })
    await nextTick()
    const list = w.findComponent(ListPage)
    w.findComponent({ name: 'DataTable' }).vm.$emit('select-all-change', { originalEvent: new Event('click'), checked: true })
    await nextTick()
    const chosen = list.emitted('update:selected').at(-1)[0]
    expect(chosen.length).toBe(100)
    await set({ selected: chosen })
    expect(w.findComponent({ name: 'DataTable' }).props('selectAll')).toBe(true)
    w.findComponent({ name: 'DataTable' }).vm.$emit('select-all-change', { originalEvent: new Event('click'), checked: false })
    expect(list.emitted('update:selected').at(-1)[0]).toEqual([])
    w.unmount()
  })

  it('a banded row keeps its band: the lot is cut by row, not by tr', async () => {
    vi.useFakeTimers()
    const { w } = mountList({}, true)
    await nextTick()
    await flushPromises().catch(() => {})
    // A row's cell and its band each say its title
    expect(w.findAll('tr.qd-row-banded').length).toBe(20)
    expect(w.findAll('.band-text').length).toBe(20)
    w.unmount()
  })
})
