/**
 * A list as a tree (#5639): rows cut on their path, path nodes made on the
 * fly, a narrowed list keeping its ancestors, the open nodes, the badge; and
 * the tree drawn by ListPage.
 *
 * Run: npm test
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import PrimeVue from 'primevue/config'
import { buildListTree, branchKeys, draftListTree, expandedFor, walkListTree, withinOpenLimit } from '../../src/composables/useListPage.tree'
import { useListPage } from '../../src/composables/useListPage'
import ListPage from '../../src/components/lists/ListPage.vue'

window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }))

let mockRouteState = { name: 'conf', params: {}, query: {}, meta: {} }
const mockRouter = { push: vi.fn(), replace: vi.fn(), hasRoute: () => false }
vi.mock('vue-router', () => ({
  useRouter: () => mockRouter,
  useRoute: () => mockRouteState,
  RouterLink: { name: 'RouterLink', props: ['to'], template: '<a><slot /></a>' },
}))
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add: vi.fn() }) }))
vi.mock('primevue/useconfirm', () => ({ useConfirm: () => ({ require: vi.fn() }) }))

const ROWS = [
  { id: 1, key: 'marketplace.amazon.apps.admi.lwa_secret', drift: true },
  { id: 2, key: 'marketplace.amazon.apps.admi.lwa_id', drift: false },
  { id: 3, key: 'marketplace.amazon.region', drift: false },
  { id: 4, key: 'mail.smtp.host', drift: true },
  { id: 5, key: 'mail', drift: false },
]
const keysOf = (nodes) => [...walkListTree(nodes)].map((n) => n.key)

describe('buildListTree (#5639)', () => {
  it('cuts the rows on their path, a path node for each segment no row stands for', () => {
    const tree = buildListTree(ROWS, { path: 'key' })
    expect(tree.map((n) => n.key)).toEqual(['marketplace', 'mail'])
    const amazon = tree[0].children[0]
    expect(amazon.key).toBe('marketplace.amazon')
    expect(amazon.row).toBeNull()
    expect(amazon.segment).toBe('amazon')
    expect(amazon.styleClass).toContain('qd-tree-path')
    const secret = amazon.children[0].children[0].children[0]
    expect(secret.segment).toBe('lwa_secret')
    expect(secret.path).toBe('marketplace.amazon.apps.admi.lwa_secret')
    expect(secret.row).toBe(ROWS[0])
    expect(secret.leaf).toBe(true)
  })

  it('takes a row that stands for a segment as that node, its children kept', () => {
    const mail = buildListTree(ROWS, { path: 'key' })[1]
    expect(mail.row).toBe(ROWS[4])
    expect(mail.children.map((n) => n.key)).toEqual(['mail.smtp'])
  })

  it('takes a path function, as a string or its segments, and a separator', () => {
    const rows = [{ id: 1, p: 'a/b' }, { id: 2, p: 'a/c' }]
    expect(keysOf(buildListTree(rows, { path: (r) => r.p, separator: '/' }))).toEqual(['a', 'a/b', 'a/c'])
    expect(keysOf(buildListTree(rows, { path: (r) => r.p.split('/'), separator: '/' }))).toEqual(['a', 'a/b', 'a/c'])
  })

  it('takes rows nested already', () => {
    const rows = [{ id: 'a', name: 'A', children: [{ id: 'b', name: 'B' }] }]
    const tree = buildListTree(rows, { children: 'children' })
    expect(keysOf(tree)).toEqual(['a', 'a/b'])
    expect(tree[0].segment).toBeNull()
    expect(tree[0].children[0].row).toBe(rows[0].children[0])
  })

  it('narrowed: keeps the matches and their ancestors, muted, and drops the rest', () => {
    const tree = buildListTree(ROWS, { path: 'key' }, { matches: (row) => row.id === 4 })
    expect(keysOf(tree)).toEqual(['mail', 'mail.smtp', 'mail.smtp.host'])
    const mail = tree[0]
    expect(mail.row).toBe(ROWS[4])
    expect(mail.muted).toBe(true)
    expect(mail.styleClass).toContain('qd-tree-muted')
    expect(mail.children[0].children[0].muted).toBe(false)
  })

  it('narrowed on a path: the match is given the path', () => {
    const tree = buildListTree(ROWS, { path: 'key' }, { matches: (_row, path) => path.includes('amazon.apps') })
    expect(keysOf(tree)).toEqual([
      'marketplace', 'marketplace.amazon', 'marketplace.amazon.apps', 'marketplace.amazon.apps.admi',
      'marketplace.amazon.apps.admi.lwa_secret', 'marketplace.amazon.apps.admi.lwa_id',
    ])
  })

  it('counts the badge: the rows under a node that satisfy it', () => {
    const tree = buildListTree(ROWS, { path: 'key', badge: { when: (r) => r.drift } })
    expect(tree[0].badge).toBe(1) // marketplace: lwa_secret
    expect(tree[1].badge).toBe(1) // mail: smtp.host, not itself
    expect(tree[0].children[0].children[0].children[0].children[0].badge).toBe(0) // a leaf
  })
})

describe('groups (#5639)', () => {
  const CARRIERS = [
    { id: 10, key: 'carrier.dhl', group: true },
    { id: 11, key: 'carrier.dhl.login', drift: false },
    { id: 12, key: 'carrier.dhl.auth.password', drift: true },
    { id: 13, key: 'carrier.ups.account', drift: false },
    { id: 14, key: 'carrier.ups.api_key', drift: true },
  ]
  const groupWhen = (node) => node.row?.group === true || /^carrier\.[^.]+$/.test(node.path)

  it('a group is one row: its members under it, not drawn, in path order', () => {
    const [carrier] = buildListTree(CARRIERS, { path: 'key', groupWhen })
    expect(keysOf([carrier])).toEqual(['carrier', 'carrier.dhl', 'carrier.ups'])
    const dhl = carrier.children[0]
    expect(dhl.group).toBe(true)
    expect(dhl.leaf).toBe(true)
    expect(dhl.row).toBe(CARRIERS[0])
    expect(dhl.standIn).toBe(false)
    expect(dhl.members).toEqual([CARRIERS[1], CARRIERS[2]])
  })

  it('a group no row stands for gets a stand-in: its path, its members', () => {
    const ups = buildListTree(CARRIERS, { path: 'key', groupWhen })[0].children[1]
    expect(ups.standIn).toBe(true)
    expect(ups.row).toEqual({ key: 'carrier.ups', members: [CARRIERS[3], CARRIERS[4]] })
  })

  it('groupField: a row whose field is true is a group', () => {
    const dhl = buildListTree(CARRIERS, { path: 'key', groupField: 'group' })[0].children[0]
    expect(dhl.group).toBe(true)
    expect(dhl.members).toHaveLength(2)
  })

  it('its members count as its own rows: the badge, expandWhen, a match', () => {
    const tree = buildListTree(CARRIERS, { path: 'key', groupWhen, badge: { when: (r) => r.drift } })
    expect(tree[0].children.map((n) => n.badge)).toEqual([1, 1])
    expect(tree[0].badge).toBe(2)
    expect(expandedFor(tree, (r) => r.drift)).toEqual({ carrier: true })
    const found = buildListTree(CARRIERS, { path: 'key', groupWhen }, { matches: (_r, path) => path.endsWith('password') })
    expect(keysOf(found)).toEqual(['carrier', 'carrier.dhl'])
    expect(found[0].children[0].muted).toBe(false)
  })
})

describe('the open nodes (#5639)', () => {
  it('branchKeys opens every node with children; expandedFor, the ancestors of the rows it names', () => {
    const tree = buildListTree(ROWS, { path: 'key' })
    expect(Object.keys(branchKeys(tree)).sort()).toEqual(['mail', 'mail.smtp', 'marketplace', 'marketplace.amazon', 'marketplace.amazon.apps', 'marketplace.amazon.apps.admi'])
    expect(Object.keys(expandedFor(tree, (r) => r.id === 4)).sort()).toEqual(['mail', 'mail.smtp'])
  })

  it('withinOpenLimit (#5670): a level at a time, in order, while the rows shown stay under the limit', () => {
    const tree = buildListTree(ROWS, { path: 'key' })
    const all = branchKeys(tree)
    // Two roots shown; 0: no limit
    expect(withinOpenLimit(tree, all, 0)).toBe(all)
    expect(withinOpenLimit(tree, all, 2)).toEqual({})
    // marketplace adds its children, mail its own, then deeper while it fits
    const shown = (keys) => [...walkListTree(tree)].filter((n) => n.depth === 0 || keys[n.key.split('.').slice(0, -1).join('.')]).length
    for (const limit of [3, 4, 5, 6, 8, 100]) {
      const keys = withinOpenLimit(tree, all, limit)
      expect(shown(keys)).toBeLessThanOrEqual(Math.max(limit, 2))
      // Only a branch whose parent is open
      for (const key of Object.keys(keys)) {
        const parent = key.split('.').slice(0, -1).join('.')
        if (parent) expect(keys[parent]).toBe(true)
      }
    }
    expect(withinOpenLimit(tree, all, 100)).toEqual(all)
    // Only the keys asked for
    expect(withinOpenLimit(tree, { mail: true }, 100)).toEqual({ mail: true })
  })
})

describe('draftListTree (#5670)', () => {
  it('the rows cut once, pruned by each filter as buildListTree alone would', () => {
    const drafts = draftListTree(ROWS, { path: 'key' })
    const path = vi.fn((r) => r.key)
    const once = draftListTree(ROWS, { path })
    const calls = path.mock.calls.length
    for (const q of ['smtp', 'amazon', '']) {
      const matches = q ? (row, p) => p.includes(q) : null
      expect(buildListTree(ROWS, { path: 'key' }, { matches, drafts })).toEqual(buildListTree(ROWS, { path: 'key' }, { matches }))
      buildListTree(ROWS, { path }, { matches, drafts: once })
    }
    expect(path.mock.calls.length).toBe(calls)
  })
})

// ── useListPage({ tree }) ───────────────────────────────────────────────────

function createMockManager() {
  return {
    name: 'conf', label: 'Key', labelPlural: 'Keys', routePrefix: 'conf', idField: 'id', localFilterThreshold: 100,
    getListFields: () => [], getFieldConfig: () => null,
    list: vi.fn().mockResolvedValue({ items: ROWS, total: ROWS.length }),
    query: vi.fn().mockResolvedValue({ items: ROWS, total: ROWS.length, fromCache: false }),
    delete: vi.fn(), invalidateCache: vi.fn(), canCreate: () => true, canUpdate: () => true, canDelete: () => true,
  }
}
let mockManager = createMockManager()
const mockOrchestrator = { get: vi.fn(() => mockManager) }

function runList(factory) {
  let result
  mount({ template: '<div></div>', setup() { result = factory(); return {} } }, { global: { provide: { qdadmOrchestrator: mockOrchestrator, qdadmEntityFilters: {} } } })
  return result
}
const loaded = async (list) => {
  await vi.waitFor(() => expect(list.items.value.length).toBe(ROWS.length))
  await nextTick()
  return list
}

describe('useListPage({ tree }) (#5639)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    sessionStorage.clear()
    mockRouteState = { name: 'conf', params: {}, query: {}, meta: {} }
    mockManager = createMockManager()
    mockOrchestrator.get.mockImplementation(() => mockManager)
  })

  it('reads every row, without the search, and shows no paginator', async () => {
    const list = await loaded(runList(() => useListPage({ entity: 'conf', tree: { path: 'key' } })))
    const params = mockManager.query.mock.calls[0][0]
    expect(params.page).toBe(1)
    expect(params.page_size).toBe(10000)
    expect(list.props.value.paginator).toBe(false)
    expect(list.props.value.tree.nodes.map((n) => n.key)).toEqual(['marketplace', 'mail'])
  })

  it('opens the branches of expandWhen, and remembers what is opened in the session', async () => {
    const list = await loaded(runList(() => useListPage({ entity: 'conf', tree: { path: 'key', expandWhen: (r) => r.id === 4 } })))
    expect(list.tree.expandedKeys.value).toEqual({ mail: true, 'mail.smtp': true })
    list.tree.collapseAll()
    expect(list.tree.expandedKeys.value).toEqual({})
    list.tree.setExpanded({ marketplace: true })
    expect(JSON.parse(sessionStorage.getItem('qdadm.tree.conf'))).toEqual({ marketplace: true })

    // A second visit: what was opened, not expandWhen
    const again = await loaded(runList(() => useListPage({ entity: 'conf', tree: { path: 'key', expandWhen: (r) => r.id === 4 } })))
    expect(again.tree.expandedKeys.value).toEqual({ marketplace: true })
  })

  it('searches on the client, on the path too: the matches, their ancestors, opened; back to what was open after', async () => {
    const list = await loaded(runList(() => useListPage({ entity: 'conf', tree: { path: 'key' } })))
    list.tree.setExpanded({ marketplace: true })
    const calls = mockManager.query.mock.calls.length
    list.searchQuery.value = 'smtp'
    await nextTick()
    await nextTick()
    // The tree narrows once the typing rests (#5670)
    expect(list.tree.nodes.value.map((n) => n.key)).toEqual(['marketplace', 'mail'])
    await new Promise((r) => setTimeout(r, 350))
    await nextTick()
    expect([...walkListTree(list.tree.nodes.value)].map((n) => n.key)).toEqual(['mail', 'mail.smtp', 'mail.smtp.host'])
    expect(list.tree.expandedKeys.value).toEqual({ mail: true, 'mail.smtp': true })
    expect(list.displayItems.value).toEqual([ROWS[3]])
    // No read again for a search
    expect(mockManager.query.mock.calls.length).toBe(calls)
    // Cleared: back at once
    list.searchQuery.value = ''
    await nextTick()
    await nextTick()
    expect(list.tree.expandedKeys.value).toEqual({ marketplace: true })
  })

  it('openLimit (#5670): a narrowing, or expandWhen, opens only what keeps the rows shown under it', async () => {
    const list = await loaded(runList(() => useListPage({ entity: 'conf', tree: { path: 'key', openLimit: 3, expandWhen: () => true } })))
    // Two roots; mail opens (one child), marketplace would pass the limit
    expect(Object.keys(list.tree.expandedKeys.value).length).toBeLessThan(Object.keys(branchKeys(list.tree.nodes.value)).length)
    list.searchQuery.value = 'a'
    await new Promise((r) => setTimeout(r, 350))
    await nextTick()
    const open = list.tree.expandedKeys.value
    expect(withinOpenLimit(list.tree.nodes.value, branchKeys(list.tree.nodes.value), 3)).toEqual(open)
    // The user still opens it all
    list.tree.expandAll()
    expect(list.tree.expandedKeys.value).toEqual(branchKeys(list.tree.nodes.value))
  })
})

describe('ListPage draws the tree (#5639)', () => {
  it('a TreeTable: the segment in the first column, the path in its tooltip, the badge on a collapsed node, cells only for rows', async () => {
    const tree = buildListTree(ROWS, { path: 'key', badge: { when: (r) => r.drift } })
    const view = { nodes: tree, expandedKeys: {}, setExpanded: vi.fn(), expandAll: vi.fn(), collapseAll: vi.fn(), badge: { severity: 'warn', label: '{count} drifting' } }
    const wrapper = mount(ListPage, {
      props: {
        items: ROWS,
        columns: [{ field: 'key', header: 'Key' }, { field: 'drift', header: 'Drift', body: (r) => (r.drift ? 'yes' : 'no') }],
        tree: view,
        paginator: false,
        dataKey: 'id',
      },
      global: { plugins: [PrimeVue], directives: { tooltip: {} } },
    })
    expect(wrapper.find('[data-list-tree]').exists()).toBe(true)
    expect(wrapper.find('.p-datatable').exists()).toBe(false)
    const rows = wrapper.findAll('[data-list-tree] tbody tr')
    expect(rows).toHaveLength(2)
    expect(rows[0].find('[data-tree-key]').attributes('title')).toBe('marketplace')
    expect(rows[0].text()).toContain('marketplace')
    expect(rows[0].find('[data-tree-badge]').text()).toBe('1')
    expect(rows[0].find('[data-tree-badge]').attributes('title')).toBe('1 drifting')
    // marketplace is a path node: no cells; mail is a row
    expect(rows[0].text()).not.toContain('no')
    expect(rows[1].text()).toContain('no')

    await wrapper.find('[data-tree-expand-all]').trigger('click')
    expect(view.expandAll).toHaveBeenCalled()
    await wrapper.find('[data-tree-collapse-all]').trigger('click')
    expect(view.collapseAll).toHaveBeenCalled()
  })

  it('a group: no toggle, its members counted beside its name, its badge shown, its node handed to the actions', async () => {
    const rows = [{ id: 1, key: 'carrier.dhl', group: true }, { id: 2, key: 'carrier.dhl.password', drift: true }]
    const tree = buildListTree(rows, { path: 'key', groupField: 'group', badge: { when: (r) => r.drift } })
    const view = { nodes: tree, expandedKeys: { carrier: true }, setExpanded: vi.fn(), expandAll: vi.fn(), collapseAll: vi.fn(), badge: { severity: 'warn', label: null } }
    const onClick = vi.fn()
    const getActions = (row, node) => [{ name: 'edit', icon: 'pi pi-pencil', ariaLabel: 'Edit', severity: 'secondary', isDisabled: false, handler: () => onClick(row, node) }]
    const wrapper = mount(ListPage, {
      props: { items: rows, columns: [{ field: 'key', header: 'Key' }], tree: view, paginator: false, dataKey: 'id', getActions },
      global: { plugins: [PrimeVue], directives: { tooltip: {} } },
    })
    const trs = wrapper.findAll('[data-list-tree] tbody tr')
    expect(trs).toHaveLength(2)
    const dhl = trs[1]
    expect(dhl.find('[data-tree-members]').text()).toContain('1')
    expect(dhl.find('[data-tree-badge]').text()).toBe('1')
    expect(dhl.find('[data-tree-toggle]').exists()).toBe(false)
    expect(trs[0].find('[data-tree-toggle]').attributes('aria-expanded')).toBe('true')
    await dhl.find('[aria-label="Edit"]').trigger('click')
    expect(onClick).toHaveBeenCalledWith(rows[0], tree[0].children[0])
  })

  it('open nodes show their children, the badge gone', () => {
    const tree = buildListTree(ROWS, { path: 'key', badge: { when: (r) => r.drift } })
    const view = { nodes: tree, expandedKeys: { mail: true }, setExpanded: vi.fn(), expandAll: vi.fn(), collapseAll: vi.fn(), badge: { severity: 'warn', label: null } }
    const wrapper = mount(ListPage, {
      props: { items: ROWS, columns: [{ field: 'key', header: 'Key' }], tree: view, paginator: false, dataKey: 'id' },
      global: { plugins: [PrimeVue], directives: { tooltip: {} } },
    })
    const rows = wrapper.findAll('[data-list-tree] tbody tr')
    expect(rows.map((r) => r.find('[data-tree-key]').attributes('data-tree-key'))).toEqual(['marketplace', 'mail', 'mail.smtp'])
    expect(rows[1].find('[data-tree-badge]').exists()).toBe(false)
  })

  it('a plain table (#5672): a toggle opens and closes a node, the rows carry their level; a sortable header cycles', async () => {
    const tree = buildListTree(ROWS, { path: 'key' })
    const setExpanded = vi.fn()
    const view = { nodes: tree, expandedKeys: { mail: true }, setExpanded, expandAll: vi.fn(), collapseAll: vi.fn(), badge: null }
    const wrapper = mount(ListPage, {
      props: { items: ROWS, columns: [{ field: 'key', header: 'Key', sortable: true }], tree: view, paginator: false, dataKey: 'id', sortField: 'key', sortOrder: 1 },
      global: { plugins: [PrimeVue], directives: { tooltip: {} } },
    })
    expect(wrapper.find('.p-treetable').exists()).toBe(false)
    const rows = wrapper.findAll('[data-list-tree] tbody tr')
    expect(rows.map((r) => r.attributes('aria-level'))).toEqual(['1', '1', '2'])
    await rows[0].find('[data-tree-toggle]').trigger('click')
    expect(setExpanded).toHaveBeenLastCalledWith({ mail: true, marketplace: true })
    await rows[1].find('[data-tree-toggle]').trigger('click')
    expect(setExpanded).toHaveBeenLastCalledWith({})
    const th = wrapper.find('[data-list-tree] thead th')
    expect(th.attributes('aria-sort')).toBe('ascending')
    await th.trigger('click')
    expect(wrapper.emitted('sort').at(-1)[0]).toEqual({ sortField: 'key', sortOrder: -1 })
    await wrapper.setProps({ sortOrder: -1 })
    await th.trigger('click')
    expect(wrapper.emitted('sort').at(-1)[0]).toEqual({ sortField: null, sortOrder: null })
  })

  it('light rows (#5672): a node cut on its path shows its segment alone; plain cells are text; actions are plain buttons with their title', async () => {
    const tree = buildListTree(ROWS, { path: 'key' })
    const view = { nodes: tree, expandedKeys: { mail: true, 'mail.smtp': true }, setExpanded: vi.fn(), expandAll: vi.fn(), collapseAll: vi.fn(), badge: null }
    const handler = vi.fn()
    const getActions = () => [{ name: 'copy', icon: 'pi pi-copy', tooltip: 'Copy the key', ariaLabel: undefined, severity: 'secondary', isDisabled: false, handler }]
    const wrapper = mount(ListPage, {
      props: { items: ROWS, columns: [{ field: 'key', header: 'Key', display: { name: 'key' } }, { field: 'drift', header: 'Drift', display: { name: 'drift' } }, { field: 'note', header: 'Note', display: { name: 'note', emptyText: 'none' } }], tree: view, paginator: false, dataKey: 'id', getActions },
      global: { plugins: [PrimeVue], directives: { tooltip: {} } },
    })
    const host = wrapper.findAll('[data-list-tree] tbody tr').find((r) => r.find('[data-tree-key="mail.smtp.host"]').exists())
    const cells = host.findAll('td')
    expect(cells[0].text()).toBe('host')
    expect(cells[1].find('span.show-display--text').text()).toBe('true')
    expect(cells[2].find('span.show-display--empty').text()).toBe('none')
    expect(wrapper.findComponent({ name: 'ShowDisplay' }).exists()).toBe(false)
    const btn = host.find('[data-action="copy"]')
    expect(btn.element.tagName).toBe('BUTTON')
    expect(btn.attributes('title')).toBe('Copy the key')
    expect(btn.attributes('aria-label')).toBe('Copy the key')
    expect(btn.classes()).toContain('p-button-secondary')
    await btn.trigger('click')
    expect(handler).toHaveBeenCalled()
  })
})
