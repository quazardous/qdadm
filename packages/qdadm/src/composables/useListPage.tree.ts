/**
 * A list drawn as a tree (#5639): `useListPage({ tree })`.
 *
 * The rows are cut on their path (`marketplace.amazon.apps.admi.lwa_secret`),
 * or nested already (`children`). A segment no row stands for is made on the
 * fly: a path node, with no cells and no actions. A narrowed list (a filter, a
 * search) keeps the rows that match and the ancestors that lead to them,
 * shown muted, and opens the branches down to them.
 *
 * The functions here are pure; `useListTree` keeps the open nodes.
 */
import { computed, ref, watch, type ComputedRef, type Ref } from 'vue'

/** A count shown on a collapsed node: the rows under it that satisfy `when` */
export interface ListTreeBadge<T = unknown> {
  when: (row: T) => boolean
  /** Its tone: 'warn' (default), 'danger', 'info', 'success', 'secondary' */
  severity?: 'warn' | 'danger' | 'info' | 'success' | 'secondary'
  /** Its tooltip, `{count}` replaced */
  label?: string
}

export interface ListTreeOptions<T = unknown> {
  /** The row's path: a field holding `a.b.c`, or a function giving it, as a string or its segments */
  path?: string | ((row: T) => string | string[])
  /** What cuts a path held as a string (default '.') */
  separator?: string
  /** Rows nested already: the field holding a row's children, in place of `path` */
  children?: string
  /** With nothing remembered, the branches holding a row that satisfies it are open */
  expandWhen?: (row: T) => boolean
  badge?: ListTreeBadge<T>
  /** The most rows read (default 10000): a tree needs them all, so it is not paged */
  limit?: number
  /**
   * The most rows the tree opens on its own (default 100), when a filter or a
   * search narrows it, or `expandWhen` opens it: the branches open a level at
   * a time, in order, while the rows shown stay under it; the user opens the
   * rest. 0: no limit (#5670)
   */
  openLimit?: number
  /**
   * Where the leaf starts: a node that satisfies it is a group, drawn as one
   * row that does not unfold; the rows under it are its members
   */
  groupWhen?: (node: ListTreeGroupCandidate<T>) => boolean
  /** A row whose field is true is a group: `groupWhen` reading `row[groupField]` */
  groupField?: string
}

/** What `groupWhen` is given */
export interface ListTreeGroupCandidate<T = unknown> {
  key: string
  path: string
  segment: string | null
  depth: number
  /** The node's row, or null for a path node */
  row: T | null
}

/** A node, as PrimeVue's TreeTable takes it */
export interface ListTreeNode {
  key: string
  /** The row, or an empty object for a path node */
  data: Record<string, unknown>
  /** The row, or null for a path node */
  row: unknown
  /** The last segment of the path; null for nested rows, which show their own cells */
  segment: string | null
  /** The whole path, joined by the separator */
  path: string
  depth: number
  children: ListTreeNode[]
  leaf: boolean
  /** Rows under the node that satisfy the badge's `when` */
  badge: number
  /** Kept as an ancestor of a match, not a match itself */
  muted: boolean
  /** A group (`groupWhen`): one row, its members under it, not drawn */
  group: boolean
  /** A group's members: the rows under it, in path order */
  members: unknown[]
  /** A group no row stands for: its row is a stand-in, `{ <path field>: path, members }` */
  standIn: boolean
  styleClass?: string
}

const asRecord = (row: unknown): Record<string, unknown> => (row && typeof row === 'object' ? (row as Record<string, unknown>) : {})

function segmentsOf<T>(row: T, options: ListTreeOptions<T>): string[] {
  const sep = options.separator ?? '.'
  const raw = typeof options.path === 'function' ? options.path(row) : asRecord(row)[options.path ?? 'path']
  const segments = Array.isArray(raw) ? raw.map(String) : raw === null || raw === undefined ? [] : String(raw).split(sep)
  return segments.filter((s) => s !== '')
}

interface Draft {
  key: string
  row: unknown
  hasRow: boolean
  segment: string | null
  path: string
  depth: number
  children: Draft[]
  /** Its members as a group, read once (#5670) */
  members?: Draft[]
}

/** The tree before any filter, built once per list of rows and pruned by each filter (#5670) */
export interface ListTreeDrafts {
  readonly roots: unknown[]
}

/** The whole tree, before any filter */
function draftTree<T>(rows: T[], options: ListTreeOptions<T>, dataKey: string): Draft[] {
  const sep = options.separator ?? '.'
  if (options.children) {
    const field = options.children
    const walk = (list: unknown[], parent: Draft | null, depth: number): Draft[] =>
      list.map((row, i) => {
        const id = asRecord(row)[dataKey]
        const key = parent ? `${parent.key}/${id ?? i}` : String(id ?? i)
        const node: Draft = { key, row, hasRow: true, segment: null, path: key, depth, children: [] }
        const kids = asRecord(row)[field]
        node.children = Array.isArray(kids) ? walk(kids, node, depth + 1) : []
        return node
      })
    return walk(rows as unknown[], null, 0)
  }
  const roots: Draft[] = []
  const byKey = new Map<string, Draft>()
  for (const row of rows) {
    const segments = segmentsOf(row, options)
    if (!segments.length) continue
    let siblings = roots
    let node: Draft | undefined
    for (let i = 0; i < segments.length; i++) {
      const key = segments.slice(0, i + 1).join(sep)
      node = byKey.get(key)
      if (!node) {
        node = { key, row: null, hasRow: false, segment: segments[i]!, path: key, depth: i, children: [] }
        byKey.set(key, node)
        siblings.push(node)
      }
      siblings = node.children
    }
    // A second row on one path: the first stays
    if (node && !node.hasRow) {
      node.row = row
      node.hasRow = true
    }
  }
  return roots
}

/** The rows' tree before any filter: build it once, then `buildListTree(…, { drafts })` per filter */
export function draftListTree<T>(rows: T[], options: ListTreeOptions<T>, dataKey = 'id'): ListTreeDrafts {
  return { roots: draftTree(rows, options, dataKey) }
}

/**
 * The tree of `rows`: cut on their path, or nested. With `matches`, only the
 * rows that satisfy it and their ancestors are kept, the ancestors muted.
 * `drafts` (from `draftListTree` on the same rows) spares cutting them again.
 */
export function buildListTree<T>(
  rows: T[],
  options: ListTreeOptions<T>,
  {
    dataKey = 'id',
    matches = null,
    drafts = null,
  }: { dataKey?: string; matches?: ((row: T, path: string) => boolean) | null; drafts?: ListTreeDrafts | null } = {}
): ListTreeNode[] {
  const isGroup = (draft: Draft): boolean => {
    if (options.groupField) return draft.hasRow && asRecord(draft.row)[options.groupField] === true
    if (!options.groupWhen) return false
    return !!options.groupWhen({ key: draft.key, path: draft.path, segment: draft.segment, depth: draft.depth, row: draft.hasRow ? (draft.row as T) : null })
  }
  const collect = (draft: Draft): Draft[] => draft.children.flatMap((c) => [...(c.hasRow ? [c] : []), ...collect(c)])
  const membersOf = (draft: Draft): Draft[] => (draft.members ??= collect(draft))
  const pathField = typeof options.path === 'string' ? options.path : options.children ? null : 'path'
  const badgeOf = (row: unknown): boolean => !!options.badge && options.badge.when(row as T)

  const finish = (draft: Draft): ListTreeNode | null => {
    if (isGroup(draft)) {
      const members = membersOf(draft)
      const memberMatch = !matches || members.some((m) => matches(m.row as T, m.path))
      const self = (draft.hasRow && (!matches || matches(draft.row as T, draft.path))) || (members.length > 0 && memberMatch)
      if (!self) return null
      const memberRows = members.map((m) => m.row)
      // A group no row stands for: a stand-in, for its cells and its actions
      const row = draft.hasRow ? draft.row : { ...(pathField ? { [pathField]: draft.path } : {}), members: memberRows }
      return {
        key: draft.key,
        data: asRecord(row),
        row,
        segment: draft.segment,
        path: draft.path,
        depth: draft.depth,
        children: [],
        leaf: true,
        badge: memberRows.filter(badgeOf).length,
        muted: false,
        group: true,
        members: memberRows,
        standIn: !draft.hasRow,
        styleClass: 'qd-tree-row qd-tree-group',
      }
    }
    const children = draft.children.map(finish).filter((n): n is ListTreeNode => n !== null)
    const self = draft.hasRow && (!matches || matches(draft.row as T, draft.path))
    // A row filtered out with no match under it, or a path node left empty
    if (!self && !children.length) return null
    let badge = 0
    for (const child of children) {
      // A group's own row counts beside its members
      badge += child.badge + (child.row !== null && !child.muted && !child.standIn && badgeOf(child.row) ? 1 : 0)
    }
    const muted = !!matches && !self
    const classes = [draft.hasRow ? 'qd-tree-row' : 'qd-tree-path', muted && draft.hasRow ? 'qd-tree-muted' : ''].filter(Boolean).join(' ')
    return {
      key: draft.key,
      data: draft.hasRow ? asRecord(draft.row) : {},
      row: draft.hasRow ? draft.row : null,
      segment: draft.segment,
      path: draft.path,
      depth: draft.depth,
      children,
      leaf: children.length === 0,
      badge,
      muted,
      group: false,
      members: [],
      standIn: false,
      styleClass: classes,
    }
  }
  const roots = (drafts?.roots as Draft[] | undefined) ?? draftTree(rows, options, dataKey)
  return roots.map(finish).filter((n): n is ListTreeNode => n !== null)
}

/** Every node, depth first */
export function* walkListTree(nodes: ListTreeNode[]): Generator<ListTreeNode> {
  for (const node of nodes) {
    yield node
    yield* walkListTree(node.children)
  }
}

/** The keys of every node with children: the tree all open */
export function branchKeys(nodes: ListTreeNode[]): Record<string, boolean> {
  const keys: Record<string, boolean> = {}
  for (const node of walkListTree(nodes)) if (node.children.length) keys[node.key] = true
  return keys
}

/** The keys of the ancestors of the rows that satisfy `when`: open, they show those rows */
export function expandedFor<T>(nodes: ListTreeNode[], when: (row: T) => boolean): Record<string, boolean> {
  const keys: Record<string, boolean> = {}
  const visit = (list: ListTreeNode[], ancestors: string[]): boolean => {
    let any = false
    for (const node of list) {
      const below = visit(node.children, [...ancestors, node.key])
      if (below) keys[node.key] = true
      const own = node.row !== null && !node.standIn && when(node.row as T)
      // A group's members count as its own rows
      if (below || own || (node.group && node.members.some((m) => when(m as T)))) any = true
    }
    return any
  }
  visit(nodes, [])
  return keys
}

/**
 * Of the branches `keys` would open, those that keep the rows shown under
 * `limit`: a level at a time, in order; a branch whose rows would pass it
 * stays closed, and so do those under it (#5670). `limit` 0: all of `keys`.
 */
export function withinOpenLimit(nodes: ListTreeNode[], keys: Record<string, boolean>, limit: number): Record<string, boolean> {
  if (!limit) return keys
  const out: Record<string, boolean> = {}
  let shown = nodes.length
  let level = nodes
  while (level.length) {
    const next: ListTreeNode[] = []
    for (const node of level) {
      if (!keys[node.key] || !node.children.length) continue
      if (shown + node.children.length > limit) continue
      out[node.key] = true
      shown += node.children.length
      next.push(...node.children)
    }
    level = next
  }
  return out
}

/** What ListPage draws a tree from, and what it calls */
export interface ListTreeView {
  nodes: ListTreeNode[]
  expandedKeys: Record<string, boolean>
  setExpanded: (keys: Record<string, boolean>) => void
  expandAll: () => void
  collapseAll: () => void
  /** The badge's tone and tooltip */
  badge: { severity: string; label: string | null } | null
}

export interface UseListTreeReturn<T> {
  nodes: ComputedRef<ListTreeNode[]>
  expandedKeys: Ref<Record<string, boolean>>
  setExpanded: (keys: Record<string, boolean>) => void
  expandAll: () => void
  collapseAll: () => void
  view: ComputedRef<ListTreeView>
  /** The rows kept, in tree order (ancestors kept for context left out) */
  rows: ComputedRef<T[]>
}

const STORE_PREFIX = 'qdadm.tree.'
function readStored(key: string): Record<string, boolean> | null {
  try {
    const raw = sessionStorage.getItem(STORE_PREFIX + key)
    const parsed = raw ? JSON.parse(raw) : null
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}
function writeStored(key: string, value: Record<string, boolean>): void {
  try {
    sessionStorage.setItem(STORE_PREFIX + key, JSON.stringify(value))
  } catch {
    /* no session storage: the open nodes are not remembered */
  }
}

/**
 * The tree of a list's rows, and its open nodes: remembered in the session
 * per list; while the list is narrowed, every branch down to a match is open,
 * and the remembered nodes come back when it no longer is.
 */
export function useListTree<T>({
  options,
  items,
  dataKey,
  matches,
  narrowed,
  storeKey,
}: {
  options: ListTreeOptions<T>
  items: Ref<T[]>
  dataKey: string
  /** The rows kept, null when the list is not narrowed on the client */
  matches: ComputedRef<((row: T, path: string) => boolean) | null>
  /** A filter or a search is on */
  narrowed: ComputedRef<boolean>
  storeKey: string
}): UseListTreeReturn<T> {
  const drafts = computed(() => draftListTree(items.value, options, dataKey))
  const nodes = computed(() => buildListTree(items.value, options, { dataKey, matches: matches.value, drafts: drafts.value }))
  const openLimit = options.openLimit ?? 100
  /** The branches opened on their own: all down to a match, or `expandWhen`'s, under the limit */
  const opened = (keys: Record<string, boolean>): Record<string, boolean> => withinOpenLimit(nodes.value, keys, openLimit)
  const remembered = ref<Record<string, boolean> | null>(readStored(storeKey))
  const expandedKeys = ref<Record<string, boolean>>({})
  let loaded = false

  function settle(): void {
    if (narrowed.value) {
      expandedKeys.value = opened(branchKeys(nodes.value))
      return
    }
    if (remembered.value) expandedKeys.value = { ...remembered.value }
    else if (options.expandWhen) expandedKeys.value = opened(expandedFor(nodes.value, options.expandWhen))
    else expandedKeys.value = {}
  }

  // The rows arrive after mount: the open nodes are settled on the first ones,
  // then again each time the list is narrowed or no longer is
  watch(nodes, () => {
    if (!loaded && items.value.length) {
      loaded = true
      settle()
    } else if (narrowed.value) {
      expandedKeys.value = opened(branchKeys(nodes.value))
    }
  })
  watch(narrowed, () => {
    if (loaded) settle()
  })

  function setExpanded(keys: Record<string, boolean>): void {
    expandedKeys.value = { ...keys }
    if (!narrowed.value) {
      remembered.value = { ...keys }
      writeStored(storeKey, remembered.value)
    }
  }

  const expandAll = (): void => setExpanded(branchKeys(nodes.value))
  const collapseAll = (): void => setExpanded({})

  const rows = computed(() => {
    const out: T[] = []
    for (const node of walkListTree(nodes.value)) {
      if (node.row !== null && !node.muted && !node.standIn) out.push(node.row as T)
      if (node.group) out.push(...(node.members as T[]))
    }
    return out
  })

  const view = computed<ListTreeView>(() => ({
    nodes: nodes.value,
    expandedKeys: expandedKeys.value,
    setExpanded,
    expandAll,
    collapseAll,
    badge: options.badge ? { severity: options.badge.severity ?? 'warn', label: options.badge.label ?? null } : null,
  }))

  return { nodes, expandedKeys, setExpanded, expandAll, collapseAll, view, rows }
}
