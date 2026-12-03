/**
 * The same filter, the same object (#5753): the list's props are rebuilt
 * whenever anything moves, and a new object for every filter repainted every
 * select of the bar.
 *
 * Run: npm test
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { useListPage } from '../../src/composables/useListPage'

// jsdom ships neither of these, and PrimeVue's Select reaches for matchMedia
// on mount. Stubbed rather than mocked away: the point of these tests is that
// a REAL paginator renders.
window.matchMedia = window.matchMedia || (() => ({
  matches: false,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
}))

let mockRouteState = { name: 'book', params: {}, query: {}, meta: {} }
const mockRouter = { push: vi.fn(), replace: vi.fn() }

vi.mock('vue-router', () => ({
  useRouter: () => mockRouter,
  useRoute: () => mockRouteState,
  RouterLink: { name: 'RouterLink', props: ['to'], template: '<a><slot /></a>' },
}))
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add: vi.fn() }) }))
vi.mock('primevue/useconfirm', () => ({ useConfirm: () => ({ require: vi.fn() }) }))

const ROWS = Array.from({ length: 10 }, (_, i) => ({ id: 100 + i, title: `Book ${100 + i}` }))

function createMockManager() {
  return {
    name: 'books',
    label: 'Book',
    labelPlural: 'Books',
    routePrefix: 'book',
    idField: 'id',
    localFilterThreshold: 100,
    getListFields: () => [{ name: 'title', type: 'text', label: 'Title' }],
    getFieldConfig: () => null,
    list: vi.fn().mockResolvedValue({ items: ROWS, total: 57 }),
    query: vi.fn().mockResolvedValue({ items: ROWS, total: 57, fromCache: false }),
    delete: vi.fn(),
    invalidateCache: vi.fn(),
    canCreate: () => true,
    canUpdate: () => true,
    canDelete: () => true,
  }
}

let mockManager = createMockManager()
const mockOrchestrator = { get: vi.fn(() => mockManager) }

/** Run useListPage inside a component and hand back its return value. */
function runList(factory) {
  let result
  mount(
    {
      template: '<div></div>',
      setup() {
        result = factory()
        return {}
      },
    },
    { global: { provide: { qdadmOrchestrator: mockOrchestrator, qdadmEntityFilters: {} } } }
  )
  return result
}


async function loaded(list) {
  await vi.waitFor(() => expect(list.totalRecords.value).toBe(57))
  return list
}

describe('the same filter, the same object (#5753)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockRouteState = { name: 'book', params: {}, query: {}, meta: {} }
    mockManager = createMockManager()
    mockOrchestrator.get.mockImplementation(() => mockManager)
  })
  afterEach(() => vi.restoreAllMocks())

  it("a filter keeps its object while it does not change; another's options change only that one", async () => {
    const list = await loaded(runList(() => {
      const l = useListPage({ entity: 'books' })
      l.addFilter('status', { options: [{ label: 'Open', value: 'open' }, { label: 'Done', value: 'done' }] })
      l.addFilter('genre', { options: [] })
      l.addFilter('owner', { searchEndpoint: '/owners' })
      return l
    }))
    const before = list.props.value.filters
    // Anything on the list moving rebuilds the props
    list.onPage({ page: 1, rows: 10 })
    await vi.waitFor(() => expect(list.props.value.first).toBe(10))
    const after = list.props.value.filters
    expect(after).toBe(before)

    list.addFilter('genre', { options: [{ label: 'Poetry', value: 'poetry' }] })
    const changed = list.props.value.filters
    expect(changed).not.toBe(before)
    expect(changed.find((f) => f.name === 'status')).toBe(before.find((f) => f.name === 'status'))
    expect(changed.find((f) => f.name === 'owner')).toBe(before.find((f) => f.name === 'owner'))
    expect(changed.find((f) => f.name === 'genre').options.map((o) => o.value)).toContain('poetry')
  })
})
