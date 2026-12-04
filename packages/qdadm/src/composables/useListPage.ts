/**
 * useListPage - Unified procedural builder for CRUD list pages
 *
 * Provides a declarative/procedural API to build list pages with:
 * - Cards zone (stats, custom content)
 * - Filter bar with search and custom filters
 * - DataTable with columns and actions
 * - Bulk selection and operations
 *
 * ## Filter Modes
 *
 * The threshold decides everything:
 * - `items >= threshold` → **manager mode**: delegate ALL filtering to EntityManager
 * - `items < threshold` → **local mode**: filter client-side
 *
 * Modes:
 * - `filterMode: 'manager'` - Always delegate to EntityManager
 * - `filterMode: 'local'` - Always filter client-side
 * - `filterMode: 'auto'` (default) - Switch to local if items < threshold
 */
import {
  ref,
  computed,
  watch,
  onMounted,
  onUnmounted,
  inject,
  provide,
  type Ref,
} from 'vue'
import { useRouter, useRoute, type RouteLocationRaw } from 'vue-router'
import {
  createDefaultRouteStatePersister,
  resolveRouteStatePersister,
  sessionScopedPersister,
  createRouteStatePersisterFactory,
  type RouteStatePersister,
} from '../routeState'
import { useConfirm } from 'primevue/useconfirm'
import { requireDeleteConfirmation } from './confirmDelete'
import { registerPageState, activeFilters } from './usePageState'
import { useNotifications } from '../notifications/NotificationStore'
import { useHooks } from './useHooks.js'
import { useEntityItemPage, type ParentConfig, type UseEntityItemPageReturn } from './useEntityItemPage.js'
import { useActiveStack } from '../chain/useActiveStack.js'
import { useI18n } from '../i18n/useI18n'
import { useLiveEntity } from './useLiveEntity'
import { formatDateOnly } from '../utils/formatters'
import { humanizeFieldName } from '../utils/humanize'
import { translateOptions, type LabeledOption } from '../i18n/optionLabels'

// Import types from dedicated types file
import type {
  Orchestrator,
  ToastHelper,
  ConfirmService,
  ColumnConfig,
  FilterConfig,
  ActionConfig,
  ResolvedAction,
  HeaderActionState,
  HeaderActionConfig,
  ResolvedHeaderAction,
  CardConfig,
  SearchConfig,
  EntityContext,
  BulkStatusActionReturn,
  ListResponse,
  AxiosError,
  UseListPageOptions,
  ListPageProps,
  ListPageEvents,
  CreateActionOptions,
  BulkStatusActionOptions,
  UseListPageReturn,
} from './useListPage.types'

// Re-export public types
export type {
  ColumnConfig,
  FilterConfig,
  FilterOptions,
  FilterType,
  FilterChoice,
  FilterChoiceBadge,
  FilterLabel,
  FilterSearchContext,
  ActionConfig,
  ResolvedAction,
  HeaderActionConfig,
  ResolvedHeaderAction,
  CardConfig,
  SearchConfig,
  BulkStatusActionReturn,
  UseListPageOptions,
  ListPageProps,
  ListPageEvents,
  CreateActionOptions,
  BulkStatusActionOptions,
  UseListPageReturn,
} from './useListPage.types'

// Stateless utilities (cookies, session storage, formatters, constants).
import {
  PAGE_SIZE_OPTIONS,
  restorePageSize,
  getSessionFilters,
  restoreSort,
  clearSessionSort,
  retireLegacyPageSizeCookie,
} from './useListPage.utils'
import { useActionRegistry } from './useActionRegistry'
import { useListFilters } from './useListPage.filters'
import { useListAlterHooks } from './useListPage.alterHooks'
import { PROGRESSIVE_ROWS_LOT } from './useProgressiveRows'
import { useOrchestrator } from '../orchestrator/useOrchestrator.js'
import { createOrchestratorToast } from './useOrchestratorToast'
import { useRun } from '../run/useRun'
import { useListTree, type UseListTreeReturn } from './useListPage.tree'
import type { RunInit } from '../run/run'

// Re-export PAGE_SIZE_OPTIONS so existing consumers (qdadm/index.ts,
// composables/index.ts) keep their import path.
export { PAGE_SIZE_OPTIONS } from './useListPage.utils'
// A VALUE, not only a type: a consumer guard should read this list rather
// than copy it, so adding a type here never turns correct code red (#2147).
export { FILTER_TYPES } from './useListPage.types'


/**
 * Unified procedural builder for CRUD list pages
 *
 * @param config - Configuration options
 * @returns List page API
 */
export function useListPage<T = unknown>(config: UseListPageOptions<T>): UseListPageReturn<T> {
  const {
    entity,
    dataKey,
    defaultSort = null,
    defaultSortOrder = -1,
    pageSize: defaultPageSize = 10,
    loadOnMount = true,
    persistFilters = true,
    sessionKey,
    persistSort = true,
    syncUrlParams = true,
    routeState = null,
    autoLoadFilters = true,
    onBeforeLoad = null,
    onAfterLoad = null,
    transformResponse = null,
  } = config
  /** The rows as a tree (#5639) */
  const treeOptions = config.tree ?? null

  const router = useRouter()
  const route = useRoute()
  // Loads show as activity on the notification badge (#2677); a no-op without notifications.
  const notifications = useNotifications()
  const confirm = useConfirm() as ConfirmService

  // Mobile detection (viewport width < 768px)
  const isMobile = ref(window.innerWidth < 768)

  // i18n integration — column headers resolve via entities.{entity}.fields.{field}
  const { i18n: kernelI18n, locale: i18nLocale, tOr } = useI18n()

  // Get EntityManager via orchestrator (#1193 — canonical injection: one
  // error-message source; erased to this file's Read-tier view)
  const orchestrator = useOrchestrator().orchestrator as unknown as Orchestrator
  const toast: ToastHelper = createOrchestratorToast(orchestrator)

  if (!orchestrator) {
    throw new Error(
      '[qdadm] Orchestrator not provided.\n' +
        'Possible causes:\n' +
        '1. Kernel not initialized - ensure createKernel().createApp() is called before mounting\n' +
        '2. Component used outside of qdadm app context\n' +
        '3. Missing entityFactory in Kernel options'
    )
  }
  const manager = orchestrator.get(entity)

  // Provide entity context for child components (e.g., SeverityTag auto-discovery)
  provide('mainEntity', entity)

  // ============ PARENT CHAIN SUPPORT ============

  const parentConfigComputed = computed<ParentConfig | null>(
    () => (route.meta?.parent as ParentConfig) || null
  )

  // Use ActiveStack for synchronous route-based context
  useActiveStack()

  // Create useEntityItemPage for PARENT entity (not for list's own entity)
  let parentPage: UseEntityItemPageReturn | null = null
  if (route.meta?.parent) {
    const parentMeta = route.meta.parent as ParentConfig
    parentPage = useEntityItemPage({
      entity: parentMeta.entity,
      loadOnMount: true,
      autoLoadParent: true,
    })
  }

  // Parent data and loading state (null if no parent)
  const parentData = computed(() => parentPage?.data.value || null)
  const parentId = computed(() => parentPage?.entityId.value || null)
  const parentLoading = computed(() => parentPage?.loading.value || false)
  const parentChain = computed(() => parentPage?.parentChain.value || new Map())

  /**
   * Build entity context with parentChain array for multi-storage routing
   */
  const entityContext = computed<EntityContext | null>(() => {
    if (!parentConfigComputed.value) {
      return null
    }

    const chain: Array<{ entity: string; id: string | number }> = []
    let currentConfig: ParentConfig | undefined = parentConfigComputed.value

    while (currentConfig) {
      const entityId = route.params[currentConfig.param] as string
      if (!entityId) break

      chain.unshift({
        entity: currentConfig.entity,
        id: entityId,
      })
      currentConfig = currentConfig.parent
    }

    return chain.length > 0 ? { parentChain: chain } : null
  })

  // Read config from manager with option overrides
  const entityName = config.entityName ?? manager.label ?? entity
  const entityNamePlural = config.entityNamePlural ?? manager.labelPlural ?? `${entityName}s`
  const routePrefix = config.routePrefix ?? manager.routePrefix ?? entity
  const resolvedDataKey = dataKey ?? manager.idField ?? 'id'

  // Session key for filter persistence (based on entity name)
  // The session's memory: per page with a sessionKey (#5440), else per entity
  const filterSessionKey = sessionKey || entity || entityName

  // App-wide route-state default (#2146). Null when the kernel said nothing,
  // or when there is no kernel at all — which is the case in tests.
  const kernelRouteState = inject<string | RouteStatePersister | null>('qdadmRouteState', null)

  // Where this list remembers what it is showing (#2146).
  //
  // WHO DECIDES, most specific first: this list, then the entity (so every
  // screen showing it agrees), then the kernel, then the default composition.
  // Each level exists because somebody has to be able to say it at that level
  // — a list is a screen's decision, an entity's medium is a modelling one,
  // and the app-wide floor belongs in the bootstrap.
  //
  // Built HERE, before the state refs, because `pageSize` is restored from it
  // and the table needs a row count from its very first render.
  const routeStateScope = entity || entityName
  const chosenRouteState = routeState ?? manager.routeState ?? kernelRouteState
  const basePersister: RouteStatePersister = chosenRouteState
    ? resolveRouteStatePersister(
        chosenRouteState,
        createRouteStatePersisterFactory({ router, route })
      )
    : createDefaultRouteStatePersister({ router, route })
  // The default keeps the sort in the session: with a sessionKey, under it (#5440)
  const persister: RouteStatePersister = sessionKey && !chosenRouteState ? sessionScopedPersister(basePersister, sessionKey) : basePersister

  // `syncUrlParams` governs WRITING, and only ever has: a list configured
  // with `false` still restored from a query string typed by hand. Kept
  // exactly, because moving this behind a seam must not change what any
  // existing app does.
  //
  // Naming a persister is a deliberate choice about a medium, so it answers
  // the URL flag rather than obeying it: `routeState` set means read AND
  // write, whatever `syncUrlParams` says about the query string.
  const routeStateWrites = chosenRouteState ? true : syncUrlParams

  const storedRouteState = persister.read(routeStateScope)

  // Entity filters registry (optional, provided by consuming app)
  const entityFilters = inject<Record<string, { search?: SearchConfig; filters?: FilterConfig[] }>>(
    'qdadmEntityFilters',
    {}
  )

  // Get HookRegistry for list:alter hook (optional, may not exist in tests)
  const hooks = useHooks()

  // ============ SESSION RESTORE ============
  const savedSession = persistFilters ? getSessionFilters(filterSessionKey) : null
  const savedSearch = (savedSession?._search as string) || ''
  const savedFilters: Record<string, unknown> | null = savedSession ? { ...savedSession } : null
  if (savedFilters) delete savedFilters._search

  // ============ STATE ============
  const items = ref<T[]>([]) as Ref<T[]>
  const loading = ref(false)
  /** The refresh button's read in flight (#5462) */
  const refreshing = ref(false)
  const selected = ref<T[]>([]) as Ref<T[]>
  const deleting = ref(false)

  // Pagination
  const page = ref(1)
  // Rows per page comes through the seam now (#2146) — by default routed to
  // the same cookie it has always used, because it is a comfort setting
  // somebody chose once, not something a link should impose on its reader.
  //
  // The legacy bare-number cookie is read when the seam has nothing, so an
  // existing user's choice survives the move; the first change retires it.
  const pageSize = ref(restorePageSize(storedRouteState?.pageSize, defaultPageSize))
  const totalRecords = ref(0)
  const rowsPerPageOptions = PAGE_SIZE_OPTIONS

  // Sorting — through the seam now (#2146), and still landing in the session
  // by default: the composition routes `sort` back to `sessionStorage` on
  // purpose, so an ordering keeps surviving a clean `/offers` the way it
  // always has. Only the key changed, which is why the legacy entry is read
  // when the seam has nothing.
  const savedSort = persistSort
    ? restoreSort(storedRouteState, filterSessionKey, {
        field: defaultSort,
        order: defaultSortOrder as 1 | -1,
      })
    : { field: defaultSort, order: defaultSortOrder as 1 | -1 }
  const sortField = ref<string | null>(savedSort.field)
  const sortOrder = ref<number>(savedSort.order)

  // Search
  const searchQuery = ref(savedSearch)
  const searchConfig = ref<SearchConfig>({
    placeholder: '',  // empty: the catalogue's core.placeholders.search, at render (#4692)
    fields: [],
    debounce: 300,
  })

  // ============ COLUMNS ============
  const columnsMap = ref<Map<string, ColumnConfig>>(new Map())
  // Track inline-supplied column headers so relabel() can fall back to them
  // when the i18n bundle has no translation for the field.
  const columnInlineHeaders = new Map<string, string | undefined>()

  // One-shot per entity+field (#1255): the catalog winning over an explicit
  // header is by design, but it must never happen silently — the day a key
  // appears, the page author learns which inline header it shadows.
  const warnedHeaderShadows = new Set<string>()
  function warnHeaderShadow(field: string, i18nValue: string, explicit: string | undefined): void {
    if (explicit === undefined || explicit === i18nValue) return
    const key = `${entity}.${field}`
    if (warnedHeaderShadows.has(key)) return
    warnedHeaderShadows.add(key)
    console.warn(
      `[qdadm] column '${field}' (${entity}): i18n key entities.${entity}.fields.${field} ` +
        `("${i18nValue}") shadows explicit header ("${explicit}") — the catalog wins by design; ` +
        `drop the inline header or remove the key.`
    )
  }

  /**
   * Resolve a column header: i18n hit on entities.{entity}.fields.{field} wins
   * (the inline `header` is the no-key fallback, not an absolute override),
   * otherwise the inline `header` option, otherwise a capitalized field name.
   */
  function resolveColumnHeader(field: string, inline?: string): string {
    if (entity && kernelI18n) {
      const trace = kernelI18n.resolve(`entities.${entity}.fields.${field}`)
      if (trace.hit) {
        warnHeaderShadow(field, trace.result, inline)
        return trace.result
      }
    }
    return inline || field.charAt(0).toUpperCase() + field.slice(1)
  }

  function addColumn(field: string, columnConfig: Partial<ColumnConfig> = {}): void {
    columnInlineHeaders.set(field, columnConfig.header)
    // Resolved header LAST so the catalog wins at registration too (#1255) —
    // previously the inline header survived until the first locale change
    // flipped it to the i18n value, silently and inconsistently.
    columnsMap.value.set(field, {
      field,
      ...columnConfig,
      header: resolveColumnHeader(field, columnConfig.header),
    })
  }

  // Re-resolve column headers when locale changes.
  watch(i18nLocale, () => {
    if (!entity || !kernelI18n) return
    for (const [field, current] of columnsMap.value.entries()) {
      const newHeader = resolveColumnHeader(field, columnInlineHeaders.get(field))
      if (current.header !== newHeader) {
        columnsMap.value.set(field, { ...current, header: newHeader })
      }
    }
  })

  /**
   * Template-side column binding helper (#1255): spread onto a PrimeVue
   * `<Column>` so `field` + `header` come from one source instead of being
   * retyped in every list template:
   *
   * ```html
   * <Column v-bind="list.column('botUuid')" sortable>
   *   <template #body="{ data }">...</template>
   * </Column>
   * ```
   *
   * Header resolution: i18n key (`entities.{entity}.fields.{field}`) >
   * `overrides.header` > inline header given to `addColumn` >
   * `manager.fields[name].label` > humanized field name.
   *
   * NOTE the precedence truth (#1255): an inline `header` is the fallback
   * used when no i18n key exists — NOT an absolute override. The catalog
   * wins by design (or a hardcoded header would pin the column to one
   * language); to pin a header, don't create the key. When a key shadows
   * an explicit header with a different value, a one-shot dev warning
   * announces it instead of letting the header change silently.
   *
   * Pure read — it never registers into columnsMap, so calling it during
   * render is safe.
   */
  function column(name: string, overrides: Partial<ColumnConfig> = {}): ColumnConfig {
    // Depend on the locale so headers re-render on locale change.
    void i18nLocale.value

    let header: string | undefined
    if (entity && kernelI18n) {
      const trace = kernelI18n.resolve(`entities.${entity}.fields.${name}`)
      if (trace.hit) {
        header = trace.result
        // Both explicit sources are checked: per-call override AND the
        // inline header registered via addColumn (values compared — a key
        // that merely copies the header stays silent).
        warnHeaderShadow(name, trace.result, overrides.header ?? columnInlineHeaders.get(name))
      }
    }
    const fieldConfig = manager.getFieldConfig(name) as { label?: string } | null | undefined
    header ??=
      overrides.header ??
      columnInlineHeaders.get(name) ??
      fieldConfig?.label ??
      humanizeFieldName(name)

    const registered = columnsMap.value.get(name)
    return { ...registered, ...overrides, field: name, header }
  }

  function removeColumn(field: string): void {
    columnsMap.value.delete(field)
  }

  function updateColumn(field: string, updates: Partial<ColumnConfig>): void {
    const existing = columnsMap.value.get(field)
    if (existing) {
      columnsMap.value.set(field, { ...existing, ...updates })
    }
  }

  /**
   * One column per listable field of the entity, in the order they are
   * declared (#4685). `password`, `textarea` and `json` fields are left out,
   * as is any field with `listable: false`; `exclude` / `only` narrow it.
   * A column already added keeps its own settings.
   */
  // What generateColumns and the cells read of the manager
  const columnSource = manager as unknown as {
    getListFields?: () => Array<{ name: string; type?: string; sortable?: boolean }>
    hasSeverityMap?: (field: string) => boolean
    name?: string
  }

  function generateColumns(options: { exclude?: string[]; only?: string[] } = {}): void {
    const skip = new Set(options.exclude ?? [])
    const only = options.only ? new Set(options.only) : null
    for (const field of columnSource.getListFields?.() ?? []) {
      const name = field.name
      if (skip.has(name) || (only && !only.has(name)) || columnsMap.value.has(name)) continue
      if (['password', 'textarea', 'json'].includes(field.type ?? '')) continue
      addColumn(name, field.sortable ? { sortable: true } : {})
    }
  }

  // Each column carries what ListPage needs to render its cells by type
  // (dates, booleans, options, severity) when the page gives no #columns slot
  const columns = computed(() =>
    Array.from(columnsMap.value.values()).map((c) => ({
      ...c,
      display: {
        name: c.field,
        ...(manager.getFieldConfig(c.field) ?? {}),
        severity: columnSource.hasSeverityMap?.(c.field) ?? false,
        entity: columnSource.name ?? entity,
      },
    }))
  )

  // ============ HEADER ACTIONS ============
  const headerActionsMap = ref<Map<string, HeaderActionConfig>>(new Map())

  function addHeaderAction(name: string, config: Omit<HeaderActionConfig, 'name'>): void {
    headerActionsMap.value.set(name, { name, ...config })
  }

  function removeHeaderAction(name: string): void {
    headerActionsMap.value.delete(name)
  }

  function getHeaderActions(): ResolvedHeaderAction[] {
    const state: HeaderActionState = {
      hasSelection: hasSelection.value,
      selectionCount: selectionCount.value,
      deleting: deleting.value,
    }
    const actions: ResolvedHeaderAction[] = []
    for (const [, action] of headerActionsMap.value) {
      if (action.visible && !action.visible(state)) continue
      actions.push({
        ...action,
        isLoading: action.loading ? action.loading(state) : false,
      })
    }
    return actions
  }

  const headerActions = computed(() => getHeaderActions())

  // ============ PERMISSION STATE ============

  const canCreate = computed(() => manager.canCreate())
  const canDelete = computed(() => manager.canDelete())

  function canEditRow(row: unknown): boolean {
    return manager.canUpdate(row)
  }

  function canDeleteRow(row: unknown): boolean {
    return manager.canDelete(row)
  }

  function getRowActions(row: unknown): ResolvedAction[] {
    return getActions(row)
  }

  function addCreateAction(labelOrOptions: string | CreateActionOptions | null = null): void {
    const options: CreateActionOptions =
      typeof labelOrOptions === 'string' ? { label: labelOrOptions } : labelOrOptions || {}

    // Read at each render: the entity's label and the verb follow the locale (#4686)
    const createLabel = options.label
      ? options.label
      : () => tOr('core.actions.createEntity', 'Create {entity}', { entity: manager.label })

    const onClick = options.routeName
      ? () =>
          router.push({
            name: options.routeName!,
            params: { ...route.params, ...options.params },
          } as { name: string; params: Record<string, string> })
      : goToCreate

    addHeaderAction('create', {
      label: createLabel,
      icon: 'pi pi-plus',
      onClick,
      visible: () => manager.canCreate(),
    })
  }

  function addBulkDeleteAction(): void {
    addHeaderAction('bulk-delete', {
      label: (state) => `Delete (${state.selectionCount})`,
      icon: 'pi pi-trash',
      severity: 'danger',
      onClick: confirmBulkDelete,
      visible: (state) => state.hasSelection && manager.canDelete(),
      loading: (state) => state.deleting,
    })
  }

  // ============ BULK STATUS ACTION ============

  function addBulkStatusAction(bulkConfig: BulkStatusActionOptions = {}): BulkStatusActionReturn {
    const {
      statusField = 'status',
      idsField = 'ids',
      bulkEndpoint = null,
      options = [],
      label = 'Change Status',
      icon = 'pi pi-sync',
      dialogTitle = 'Change Status',
    } = bulkConfig

    const showDialog = ref(false)
    const selectedStatus = ref<unknown>(null)
    const updating = ref(false)

    addHeaderAction('bulk-status', {
      label: (state) => `${label} (${state.selectionCount})`,
      icon,
      severity: 'info',
      onClick: () => {
        showDialog.value = true
      },
      visible: (state) => state.hasSelection,
      loading: () => updating.value,
    })

    async function execute(): Promise<void> {
      if (!selectedStatus.value || selected.value.length === 0) return

      updating.value = true
      try {
        const ids = selected.value.map((item) => (item as Record<string, unknown>)[resolvedDataKey])
        const bulkPath = bulkEndpoint || 'bulk/status'

        const payload = {
          [idsField]: ids,
          [statusField]: selectedStatus.value,
        }

        const response = (await manager.request('PATCH', bulkPath, { data: payload })) as {
          updated?: number
          failed?: number
        }

        if (response.updated && response.updated > 0) {
          toast.add({
            severity: 'success',
            summary: 'Updated',
            detail: `${response.updated} ${response.updated > 1 ? entityNamePlural : entityName} updated`,
            life: 3000,
          })
        }
        if (response.failed && response.failed > 0) {
          toast.add({
            severity: 'warn',
            summary: 'Partial Success',
            detail: `${response.failed} ${response.failed > 1 ? entityNamePlural : entityName} failed`,
            life: 5000,
          })
        }

        selected.value = []
        selectedStatus.value = null
        showDialog.value = false
        loadItems({}, { force: true })
      } catch (error) {
        const axiosError = error as AxiosError
        toast.add({
          severity: 'error',
          summary: 'Error',
          detail: axiosError.response?.data?.detail || 'Bulk update failed',
          life: 5000,
        })
      } finally {
        updating.value = false
      }
    }

    function cancel(): void {
      showDialog.value = false
      selectedStatus.value = null
    }

    const statusOptions = ref(options)

    function setOptions(newOptions: Array<{ label: string; value: unknown }>): void {
      statusOptions.value = newOptions
    }

    return {
      showDialog,
      selectedStatus,
      updating,
      statusOptions,
      dialogTitle,
      execute,
      cancel,
      setOptions,
    }
  }

  // ============ CARDS ============
  const cardsMap = ref<Map<string, CardConfig>>(new Map())

  function addCard(name: string, cardConfig: Omit<CardConfig, 'name'>): void {
    cardsMap.value.set(name, { name, ...cardConfig })
  }

  function updateCard(name: string, cardConfig: Partial<CardConfig>): void {
    const existing = cardsMap.value.get(name)
    if (existing) {
      cardsMap.value.set(name, { ...existing, ...cardConfig })
    }
  }

  function removeCard(name: string): void {
    cardsMap.value.delete(name)
  }

  const cards = computed(() => Array.from(cardsMap.value.values()))

  // ============ FILTERS (#1195 — extracted subsystem) ============
  // loadItems and setSearch are passed as thunks: both are declared further
  // down and only ever run post-setup.
  // Where this list remembers what it is showing (#2146).
  //
  // The scope is the entity, so two lists on one route stop colliding — the
  // case page-compositions.md currently tells people to dodge by turning
  // persistence off entirely.
  //
  // `syncUrlParams` governs WRITING, and only ever has: a list configured
  // with `false` still restored from a query string typed by hand. Kept
  // exactly, because moving this behind a seam must not change what any
  // existing app does — the asymmetry is arguable, but arguing it belongs in
  // its own change with its own changelog line.
  //
  // Naming a persister is a deliberate choice about a medium, so it answers
  // the URL flag rather than obeying it: `routeState` set means read AND
  // write, whatever `syncUrlParams` says about the query string.

  const listFilters = useListFilters({
    entityName,
    persister,
    routeStateScope,
    routeStateWrites,
    pageSize,
    sortField,
    sortOrder,
    persistSort,
    manager,
    orchestrator,
    items: items as Ref<unknown[]>,
    page,
    searchQuery,
    savedFilters,
    persistFilters,
    autoLoadFilters,
    filterSessionKey,
    entityFilters,
    loadItems: () => loadItems(),
    setSearch: (searchCfg) => setSearch(searchCfg),
  })
  const {
    filtersMap,
    filterValues,
    filters,
    hasActiveFilters,
    hasFieldFilters,
    addFilter,
    removeFilter,
    setFilterOptions,
    setFilterValue,
    updateFilters,
    onFiltersChanged,
    clearFilters,
    isFilterAtDefault,
    initFromRegistry,
    loadFilterOptions,
    updateCacheBasedFilters,
    restoreFilters,
    writeStateToUrl,
    persistSessionFilters,
    readStoredFilter,
    storedFilterValue,
  } = listFilters

  // ============ ACTIONS ============
  function resolveValue<T>(value: T | ((row: unknown) => T), row: unknown): T {
    return typeof value === 'function' ? (value as (row: unknown) => T)(row) : value
  }

  // #1193 — shared registry skeleton; row-aware resolution stays here
  const actionRegistry = useActionRegistry<ActionConfig, unknown, ResolvedAction>({
    defaults: { severity: 'secondary' },
    resolve: (action, row) => {
      if (action.visible && !action.visible(row)) return null
      return {
        name: action.name,
        icon: action.icon ? resolveValue(action.icon, row) : undefined,
        tooltip: action.tooltip ? resolveValue(action.tooltip, row) : undefined,
        // An icon alone has no name: the label read aloud, and the one a test finds it by (#5323)
        ariaLabel: action.ariaLabel ? resolveValue(action.ariaLabel, row) : action.tooltip ? resolveValue(action.tooltip, row) : undefined,
        severity: resolveValue(action.severity || 'secondary', row),
        isDisabled: action.disabled ? action.disabled(row) : false,
        handler: () => action.onClick(row),
      }
    },
  })

  function addAction(name: string, actionConfig: Omit<ActionConfig, 'name'>): void {
    actionRegistry.add({ name, ...actionConfig } as ActionConfig)
  }

  function removeAction(name: string): void {
    actionRegistry.remove(name)
  }

  /** The row's actions; in a tree, its node too, handed to `onClick` (#5639) */
  function getActions(row: unknown, node?: unknown): ResolvedAction[] {
    const resolved = actionRegistry.resolveAll(row)
    if (node === undefined) return resolved
    return resolved.map((r) => {
      const action = actionRegistry.actionsMap.value.get(r.name)
      return action ? { ...r, handler: () => action.onClick(row, node) } : r
    })
  }

  // ============ SEARCH ============
  function setSearch(searchCfg: Partial<SearchConfig>): void {
    searchConfig.value = { ...searchConfig.value, ...searchCfg }
  }

  // ============ CACHE MODE ============
  const fromCache = ref(false)

  // The same rows keep the same array (#5753): a filter's options arriving
  // re-reads the filters, and a new array would repaint every row of the table
  let lastFiltered: T[] = []
  const sameRows = (a: T[], b: T[]): boolean => a.length === b.length && a.every((row, i) => row === b[i])
  const filteredItems = computed(() => {
    const result = narrowItems()
    if (sameRows(result, lastFiltered)) return lastFiltered
    lastFiltered = result
    return result
  })
  function narrowItems(): T[] {
    let result = [...items.value]
    // A tree narrows on the client, its ancestors kept (#5639)
    if (treeOptions) return result

    // local_filter: post-filter hack for edge cases
    for (const [name, value] of Object.entries(filterValues.value)) {
      if (value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) continue
      const filterDef = filtersMap.value.get(name)
      if (typeof filterDef?.local_filter !== 'function') continue
      result = result.filter((item) => filterDef.local_filter!(item, value))
    }

    // local_search: post-filter hack for external lookups
    if (searchQuery.value && typeof searchConfig.value.local_search === 'function') {
      const query = searchQuery.value.toLowerCase()
      result = result.filter((item) => searchConfig.value.local_search!(item, query))
    }

    return result
  }

  // ============ TREE (#5639) ============
  /** The search the tree narrows on: the typed one once it rests, as the list reads its rows (#5670) */
  const treeQuery = ref(searchQuery.value)
  /** A row is kept: the local filters, and the search, on its path too */
  function treeRowPasses(row: unknown, path: string): boolean {
    for (const [name, value] of Object.entries(filterValues.value)) {
      if (value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) continue
      const filterDef = filtersMap.value.get(name)
      if (typeof filterDef?.local_filter === 'function' && !filterDef.local_filter(row, value)) return false
    }
    const query = treeQuery.value.trim().toLowerCase()
    if (!query) return true
    if (typeof searchConfig.value.local_search === 'function') return !!searchConfig.value.local_search(row, query)
    if (path.toLowerCase().includes(query)) return true
    const record = (row ?? {}) as Record<string, unknown>
    const fields = searchConfig.value.fields?.length ? searchConfig.value.fields : Object.keys(record)
    return fields.some((f) => {
      const v = record[f]
      return (typeof v === 'string' || typeof v === 'number') && String(v).toLowerCase().includes(query)
    })
  }
  const treeNarrowsLocally = computed(() => {
    if (treeQuery.value.trim()) return true
    return Object.entries(filterValues.value).some(([name, value]) => {
      if (value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) return false
      return typeof filtersMap.value.get(name)?.local_filter === 'function'
    })
  })
  const listTree: UseListTreeReturn<T> | null = treeOptions
    ? useListTree<T>({
        options: treeOptions,
        items,
        dataKey: resolvedDataKey,
        matches: computed(() => (treeNarrowsLocally.value ? (row: T, path: string) => treeRowPasses(row, path) : null)),
        narrowed: computed(() => !!treeQuery.value || hasFieldFilters.value),
        storeKey: filterSessionKey,
      })
    : null

  const displayItems = computed(() => (listTree ? listTree.rows.value : filteredItems.value))

  // ============ LOADING ============
  let filterOptionsLoaded = false
  let warnedTreeLimit = false

  async function loadItems(
    extraParams: Record<string, unknown> = {},
    { force = false } = {}
  ): Promise<void> {
    if (!manager) return

    if (force && manager.invalidateCache) {
      manager.invalidateCache()
    }

    // Delayed loading indicator (#1222): near-synchronous loads (cache/local
    // storage, fast APIs) used to flip loading true->false within one frame,
    // interrupting PrimeVue's overlay-mask enter transition — the leave
    // transitionend never fired and the invisible mask stayed in the DOM,
    // swallowing every subsequent click (sort toggles became no-ops). The
    // spinner only appears when a load actually takes time.
    const loadingTimer = setTimeout(() => {
      loading.value = true
    }, 150)
    try {
      let params: Record<string, unknown> = { ...extraParams }

      // A tree reads every row (#5639): its ancestors are needed
      params.page = treeOptions ? 1 : page.value
      params.page_size = treeOptions ? treeOptions.limit ?? 10000 : pageSize.value
      if (sortField.value) {
        params.sort_by = sortField.value
        params.sort_order = sortOrder.value === 1 ? 'asc' : 'desc'
      }

      if (searchQuery.value && typeof searchConfig.value.local_search !== 'function' && !treeOptions) {
        params.search = searchQuery.value
        if (searchConfig.value.fields && searchConfig.value.fields.length > 0) {
          params.searchFields = searchConfig.value.fields
        }
      }

      const filtersObj: Record<string, unknown> = {}
      for (const [name, value] of Object.entries(filterValues.value)) {
        // None chosen: off, an empty array too (#5467)
        if (value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) continue
        const filterDef = filtersMap.value.get(name)
        if (typeof filterDef?.local_filter === 'function') continue

        if (typeof filterDef?.toQuery === 'function') {
          const query = filterDef.toQuery(value)
          if (query && typeof query === 'object') {
            Object.assign(filtersObj, query)
          }
        } else {
          filtersObj[name] = value
        }
      }

      if (parentConfigComputed.value?.foreignKey && parentConfigComputed.value?.param) {
        const parentIdFromRoute = route.params[parentConfigComputed.value.param]
        if (parentIdFromRoute) {
          filtersObj[parentConfigComputed.value.foreignKey] = parentIdFromRoute
        }
      }

      if (Object.keys(filtersObj).length > 0) {
        params.filters = filtersObj
      }

      if (onBeforeLoad) {
        params = onBeforeLoad(params) || params
      }

      // The request shows as activity on the notification badge (#2677).
      const response = await notifications.track(
        manager.query
          ? manager.query(params, { routingContext: entityContext.value })
          : manager.list(params, entityContext.value)
      )

      fromCache.value = response.fromCache || false

      let processedData: { items: T[]; total: number }
      if (transformResponse) {
        processedData = transformResponse(response as ListResponse<T>)
      } else {
        processedData = {
          items: (response.items || []) as T[],
          total: response.total || response.items?.length || 0,
        }
      }

      items.value = processedData.items
      totalRecords.value = processedData.total
      if (treeOptions && processedData.total > processedData.items.length && !warnedTreeLimit) {
        warnedTreeLimit = true
        console.warn(`[qdadm] The tree of "${entity}" shows ${processedData.items.length} rows of ${processedData.total}: a tree is not paged, raise tree.limit`)
      }

      if (onAfterLoad) {
        onAfterLoad(response as ListResponse<T>, processedData)
      }
    } catch (error) {
      toast.add({
        severity: 'error',
        summary: 'Error',
        detail: `Failed to load ${entityNamePlural}`,
        life: 5000,
      })
      console.error('Load error:', error)
    } finally {
      clearTimeout(loadingTimer)
      loading.value = false
    }
  }

  // ============ PAGINATION & SORTING ============
  function onPage(event: { page: number; rows: number }): void {
    page.value = event.page + 1
    pageSize.value = event.rows
    // Written by writeStateToUrl() below, through the persister, rather than
    // straight to a cookie from here (#2146).
    retireLegacyPageSizeCookie()
    // The page joins the URL (#2113) — it was the only piece of list state
    // that survived nothing, so leaving a list for a detail view and coming
    // back dropped the user on page 1.
    writeStateToUrl()
    loadItems()
  }

  function onSort(event: { sortField: string | null; sortOrder: number | null }): void {
    // removableSort's third state ("sort removed") reaches us as nulls —
    // fall back to the list's default sort instead of loading unsorted
    // (#1222: on the cache path an unsorted load re-served the cache in
    // whatever order the previous sort left it, a visual no-op).
    if (!event.sortField || !event.sortOrder) {
      sortField.value = defaultSort
      sortOrder.value = defaultSortOrder
    } else {
      sortField.value = event.sortField
      sortOrder.value = event.sortOrder as 1 | -1
    }
    // Written through the persister by writeStateToUrl(), not straight to
    // the session from here (#2146). The legacy entry is retired at the same
    // time, so it cannot shadow the seam on a later read.
    if (persistSort) {
      writeStateToUrl()
      clearSessionSort(filterSessionKey)
    }
    loadItems()
  }

  // ============ NAVIGATION ============

  function findCreateRoute(): { name: string; params?: Record<string, unknown> } {
    const parentConfigVal = route.meta?.parent as ParentConfig | undefined

    if (parentConfigVal) {
      const currentMatched = route.matched[route.matched.length - 1]
      if (currentMatched) {
        const createPath = `${currentMatched.path}/create`
        const createRoute = router.getRoutes().find((r) => r.path === createPath)
        if (createRoute?.name) {
          return { name: createRoute.name as string, params: route.params as Record<string, unknown> }
        }
      }

      const currentName = route.name as string
      if (currentName && currentName.endsWith('s')) {
        const singularName = currentName.slice(0, -1)
        const createRouteName = `${singularName}-create`
        if (router.hasRoute(createRouteName)) {
          return { name: createRouteName, params: route.params as Record<string, unknown> }
        }
      }
    }

    return { name: `${routePrefix}-create` }
  }

  /** Route names already reported as missing — one warning each. */
  const warnedMissingRoutes = new Set<string>()

  /**
   * Navigate by route name, and say something when that name does not exist
   * (#1923 lot 2).
   *
   * The failure this catches is quiet by nature: the route prefix is derived
   * from the entity name, so a mismatch between the side that NAMES routes
   * and the side that LOOKS THEM UP produces a push to a name nobody
   * registered. Nothing happens, and nothing says why — the divergence that
   * caused #1923 behaved exactly like this, invisible until someone clicked.
   *
   * We warn at the moment of use rather than auditing the prefix upfront: an
   * entity that only ever appears as a child of another has no routes under
   * its own prefix and is perfectly healthy, so an upfront check would cry
   * wolf. A warning nobody trusts is worse than none (ADR 0011).
   */
  function pushNamedRoute(name: string, params?: Record<string, unknown>): void {
    if (!router.hasRoute(name)) {
      if (!warnedMissingRoutes.has(name)) {
        warnedMissingRoutes.add(name)
        console.warn(
          `[qdadm] No route named "${name}" — this navigation does nothing. ` +
            `The list for "${entity}" derives it from the route prefix ` +
            `"${routePrefix}". Either that page is not declared, or the ` +
            `prefix disagrees with the one its routes were registered under ` +
            `(pass routePrefix on the entity, or on useListPage, to pin it).`
        )
      }
      return
    }
    router.push({ name, ...(params ? { params } : {}) } as RouteLocationRaw)
  }

  function goToCreate(): void {
    const target = findCreateRoute() as { name: string; params?: Record<string, unknown> }
    pushNamedRoute(target.name, target.params)
  }

  function goToEdit(item: unknown): void {
    if (openInRun('edit', item)) return
    pushNamedRoute(`${routePrefix}-edit`, {
      [manager.idField]: (item as Record<string, unknown>)[resolvedDataKey] as string,
    })
  }

  function goToShow(item: unknown): void {
    if (openInRun('show', item)) return
    pushNamedRoute(`${routePrefix}-show`, {
      [manager.idField]: (item as Record<string, unknown>)[resolvedDataKey] as string,
    })
  }

  // ============ RUNS (#5343) ============

  const run = useRun()

  /** The list's filter, in words: the values chosen, and the search */
  function filterText(): string | undefined {
    const parts: string[] = []
    for (const [name, def] of filtersMap.value.entries()) {
      const value = filterValues.value[name]
      if (value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0) || isFilterAtDefault(name)) continue
      // Its own words (#5467): the filter's describe, or its component's
      const describe = def.describe ?? (def.component && typeof def.component === 'object' ? (def.component as { describe?: (v: unknown) => string | undefined }).describe : undefined)
      const own = typeof describe === 'function' ? describe(value) : undefined
      if (own) {
        parts.push(own)
        continue
      }
      const values = Array.isArray(value) ? value : [value]
      parts.push(values.map((v) => String(def.options?.find((o) => o.value === v || String(o.value) === String(v))?.label ?? v)).join(', '))
    }
    if (searchQuery.value) parts.push(`"${searchQuery.value}"`)
    return parts.length ? parts.join(', ') : undefined
  }

  /** The list's order, in words: "Title ↑" */
  function orderText(): string | undefined {
    if (!sortField.value) return undefined
    return `${column(sortField.value).header ?? sortField.value} ${sortOrder.value === -1 ? '↓' : '↑'}`
  }

  /**
   * A run over the list's rows, in their order, with its filter and order in
   * words; the route of `start` (or of the first row), or null when the
   * entity has no such page.
   */
  function runRoute(target: 'edit' | 'show', start?: unknown, init: Partial<RunInit> = {}) {
    const name = `${routePrefix}-${target}`
    if (!router.hasRoute(name)) return null
    const ids = (items.value as Array<Record<string, unknown>>).map((row) => String(row[resolvedDataKey]))
    if (!ids.length) return null
    const params = { ...(route.params as Record<string, string>) }
    delete params[manager.idField]
    return run.startRun({
      entity,
      items: ids,
      filter: filterText(),
      order: orderText(),
      route: { name, param: manager.idField, params },
      ...(start !== undefined ? { start: String((start as Record<string, unknown>)[resolvedDataKey]) } : {}),
      ...init,
    })
  }

  /** Opening a row of a filtered list walks that list (#5343) */
  function openInRun(target: 'edit' | 'show', item: unknown): boolean {
    if (!hasActiveFilters.value || items.value.length < 2) return false
    const to = runRoute(target, item)
    if (!to) return false
    router.push(to)
    return true
  }

  /**
   * Walk the list's rows one after the other, from the first: its edit page,
   * else its show page, with the run bar (#5343)
   */
  async function startRun(init: Partial<RunInit> = {}): Promise<void> {
    const to = runRoute(router.hasRoute(`${routePrefix}-edit`) ? 'edit' : 'show', undefined, init)
    if (to) await router.push(to)
  }

  // ============ MOBILE ROW TAP ============

  function getPrimaryRowAction(): 'edit' | 'show' | null {
    const editRouteName = `${routePrefix}-edit`
    const showRouteName = `${routePrefix}-show`

    if (router.hasRoute(editRouteName)) {
      return 'edit'
    }
    if (router.hasRoute(showRouteName)) {
      return 'show'
    }
    return null
  }

  function onRowClick(item: unknown, originalEvent: Event): void {
    if (!isMobile.value) return
    if (hasBulkActions.value && selected.value.length > 0) return

    const target = originalEvent?.target as HTMLElement
    if (target?.closest('button, a, .p-button, .table-actions, input, .p-checkbox')) {
      return
    }

    const action = getPrimaryRowAction()
    if (action === 'edit') {
      goToEdit(item)
    } else if (action === 'show') {
      goToShow(item)
    }
  }

  const hasRowTapAction = computed(() => isMobile.value && getPrimaryRowAction() !== null)

  // ============ DELETE ============
  async function deleteItem(item: unknown, labelField = 'name'): Promise<void> {
    try {
      const itemRecord = item as Record<string, unknown>
      await manager.delete(itemRecord[resolvedDataKey] as string | number)
      toast.add({
        severity: 'success',
        summary: 'Deleted',
        detail: `${entityName} "${itemRecord[labelField] || itemRecord[resolvedDataKey]}" deleted`,
        life: 3000,
      })
      loadItems({}, { force: true })
    } catch (error) {
      const axiosError = error as AxiosError
      toast.add({
        severity: 'error',
        summary: 'Error',
        detail: axiosError.response?.data?.detail || `Failed to delete ${entityName}`,
        life: 5000,
      })
    }
  }

  function confirmDelete(item: unknown, labelField = 'name'): void {
    const itemRecord = item as Record<string, unknown>
    requireDeleteConfirmation(confirm, tOr, {
      message: tOr('core.messages.confirmDeleteItem', 'Delete {entity} "{label}"?', {
        entity: entityName,
        label: String(itemRecord[labelField] || itemRecord[resolvedDataKey]),
      }),
      header: tOr('core.messages.confirmDeleteTitle', 'Confirm Delete'),
      accept: () => deleteItem(item, labelField),
    })
  }

  // ============ BULK OPERATIONS ============
  const hasSelection = computed(() => selected.value.length > 0)
  const selectionCount = computed(() => selected.value.length)

  async function bulkDelete(): Promise<void> {
    deleting.value = true
    let successCount = 0
    let errorCount = 0

    for (const item of [...selected.value]) {
      try {
        const itemRecord = item as Record<string, unknown>
        await manager.delete(itemRecord[resolvedDataKey] as string | number)
        successCount++
      } catch {
        errorCount++
      }
    }

    deleting.value = false
    selected.value = []

    if (successCount > 0) {
      toast.add({
        severity: 'success',
        summary: 'Deleted',
        detail: `${successCount} ${successCount > 1 ? entityNamePlural : entityName} deleted`,
        life: 3000,
      })
    }
    if (errorCount > 0) {
      toast.add({
        severity: 'error',
        summary: 'Error',
        detail: `Failed to delete ${errorCount} ${errorCount > 1 ? entityNamePlural : entityName}`,
        life: 5000,
      })
    }

    loadItems({}, { force: true })
  }

  function confirmBulkDelete(): void {
    const count = selected.value.length
    requireDeleteConfirmation(confirm, tOr, {
      message: tOr('core.messages.confirmBulkDelete', 'Delete {count} {entities}?', {
        count,
        entities: count > 1 ? entityNamePlural : entityName,
      }),
      header: tOr('core.messages.confirmBulkDeleteTitle', 'Confirm Bulk Delete'),
      accept: bulkDelete,
    })
  }

  // ============ WATCHERS ============
  let searchTimeout: ReturnType<typeof setTimeout> | null = null
  /** A search set by the list itself, already applied: no reload of its own (#5428) */
  let skipSearchWatch = false
  watch(searchQuery, () => {
    if (skipSearchWatch) {
      skipSearchWatch = false
      treeQuery.value = searchQuery.value
      return
    }
    if (searchTimeout) clearTimeout(searchTimeout)
    // A tree back to all its rows at once; narrowed once the typing rests (#5670)
    if (treeOptions && !searchQuery.value) treeQuery.value = ''
    searchTimeout = setTimeout(() => {
      // A tree searches the rows it has (#5639): nothing to read again
      if (treeOptions) {
        treeQuery.value = searchQuery.value
        persistSessionFilters()
        writeStateToUrl()
        return
      }
      onFiltersChanged()
    }, searchConfig.value.debounce || 300)
  })

  watch(items, async () => {
    try {
      await updateCacheBasedFilters()
    } catch (error) {
      console.warn('[qdadm] Failed to update cache-based filters:', error)
    }
  })

  // ============ ROWS DRAWN IN LOTS (#5757) ============
  // The list's `progressiveRows`, else the app's `features.lists.progressiveRows`,
  // else lots of 20; the list:alter hooks have the last word
  const listFeatures = inject<{ lists?: { refresh?: boolean; progressiveRows?: number | false } } | null>('qdadmFeatures', null)
  const progressiveRows = ref<number | false>(config.progressiveRows ?? listFeatures?.lists?.progressiveRows ?? PROGRESSIVE_ROWS_LOT)

  // ============ HOOKS (#1195 — extracted subsystem) ============
  const alterHooks = useListAlterHooks({
    hooks,
    entity,
    manager,
    columnsMap,
    filtersMap,
    filterValues,
    headerActionsMap,
    actionRegistry,
    progressiveRows,
  })
  const { invokeListAlterHook, invokeFilterAlterHook } = alterHooks

  // ============ LIFECYCLE ============
  initFromRegistry()

  /** Set once mounted; a watcher made after an await is not stopped with the component */
  let stopFollowing: (() => void) | null = null
  const blank = (v: unknown): boolean => v === null || v === undefined || v === ''
  const same = (a: unknown, b: unknown): boolean => (blank(a) && blank(b)) || JSON.stringify(a) === JSON.stringify(b) || String(a) === String(b)
  const addressState = (): Record<string, unknown> => persister?.read(routeStateScope) ?? {}

  /** Whether the address says something about this filter: a value, or its empty token (#5460) */
  const inAddress = (stored: Record<string, unknown>, name: string): boolean => readStoredFilter(name, stored[name]).present

  /** Shown, and not in the address: what the session brought back (#5425) */
  function shownNotInAddress(stored = addressState()): boolean {
    if (searchQuery.value && blank(stored.search)) return true
    // A filter emptied against its default is shown too: as its empty token (#5460)
    return [...filtersMap.value.keys()].some((name) => !blank(storedFilterValue(name, filterValues.value[name])) && !inAddress(stored, name))
  }

  /** The address names one of the list's filters, or its search (#5428) */
  function addressNames(stored: Record<string, unknown>): boolean {
    return !blank(stored.search) || [...filtersMap.value.keys()].some((name) => inAddress(stored, name))
  }

  /** The session kept a value for this filter, its empty choice included (#5460) */
  const inSession = (name: string): boolean => !!savedFilters && name in savedFilters && !blank(storedFilterValue(name, savedFilters[name]))

  /**
   * A link that names some filters describes a whole state (#5428): the
   * session's other filters go back to their default, and its search goes,
   * except the filters declared `keepFromSession`. A bare address takes the
   * session back. Returns whether anything was dropped.
   */
  function dropSessionUnderLink(): boolean {
    if (!savedSession) return false
    const stored = addressState()
    if (!addressNames(stored)) return false
    let dropped = false
    for (const [name, def] of filtersMap.value) {
      if (def.keepFromSession || inAddress(stored, name) || !inSession(name)) continue
      filterValues.value[name] = def.default ?? null
      dropped = true
    }
    if (savedSearch && blank(stored.search) && searchQuery.value) {
      searchQuery.value = ''
      skipSearchWatch = true
      dropped = true
    }
    return dropped
  }

  /**
   * The address changed under a mounted list (#5428): a card's link while
   * already on it, the side menu. The list follows it under the same rule,
   * and ignores its own writes, which say what it already shows.
   */
  function followAddress(): void {
    const stored = addressState()
    const names = addressNames(stored)
    const next: Record<string, unknown> = { ...filterValues.value }
    let changed = false
    for (const [name, def] of filtersMap.value) {
      const read = readStoredFilter(name, stored[name])
      const want = read.present ? read.value : names && !def.keepFromSession ? def.default ?? null : next[name]
      if (!same(want, next[name])) {
        next[name] = want
        changed = true
      }
    }
    const wantSearch = !blank(stored.search) ? String(stored.search) : names ? '' : searchQuery.value
    const searchChanged = wantSearch !== searchQuery.value
    if (!changed && !searchChanged) {
      // A bare address on a filtered list: say the filters again
      if (shownNotInAddress(stored)) writeStateToUrl()
      return
    }
    filterValues.value = next
    if (searchChanged) {
      searchQuery.value = wantSearch
      // Its own watcher would reload later: this change is already applied
      skipSearchWatch = true
    }
    const wantPage = Number(stored.page)
    page.value = Number.isInteger(wantPage) && wantPage > 0 ? wantPage : 1
    loadItems()
    persistSessionFilters()
    if (shownNotInAddress()) writeStateToUrl()
  }

  function handleResize(): void {
    isMobile.value = window.innerWidth < 768
  }

  onMounted(async () => {
    window.addEventListener('resize', handleResize)
    if (treeOptions && hasBulkActions.value && import.meta.env.DEV) {
      console.warn(`[qdadm] The tree of "${entity}" has bulk actions: a tree selects no rows, give them as row actions`)
    }

    // Two kinds of work, and they used to be interleaved (#1934).
    //
    // SETTLING THE QUERY comes first, and only this blocks the rows.
    // `restoreFilters()` reads the filters, the search and the page out of
    // the URL; the alter hooks may add filters and their default values, and
    // may replace a filter's `toQuery`/`local_filter` — all of which
    // `loadItems()` reads. Skipping ahead of them sends the wrong request,
    // and nothing retries it.
    //
    // FETCHING comes second. Filter options populate dropdowns and have no
    // bearing on what the rows request, so the rows no longer wait behind
    // them: a page whose filters pull options from related entities used to
    // show nothing until every one of those round trips had returned.
    restoreFilters()

    await invokeFilterAlterHook()
    await invokeListAlterHook()

    // A link naming some filters: the session's others go (#5428)
    if (dropSessionUnderLink()) persistSessionFilters()

    // Filters the session brought back that the address does not carry go
    // into it, once, by replace (#5425): the address says what the list
    // shows, a copied link keeps it, and the domain resolver sees them. A
    // value the address carries won over the session's in restoreFilters().
    if (savedSession && shownNotInAddress()) writeStateToUrl()

    // From now on, the list follows its address (#5428)
    const own = { name: route?.name, path: route?.path }
    stopFollowing = watch(
      () => route?.query,
      () => {
        if (!route || route.name !== own.name || route.path !== own.path) return
        followAddress()
      }
    )

    if (loadOnMount && manager) {
      loadItems()
    }

    if (!filterOptionsLoaded) {
      filterOptionsLoaded = true
      // Deliberately not awaited: the dropdowns fill in when they fill in.
      void loadFilterOptions().catch((error) => {
        console.warn('[qdadm] Failed to load filter options:', error)
      })
    }
  })

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
    stopFollowing?.()
  })

  // What this list is doing, for the debug tools and the MCP (#2363): counts and names, never row contents
  onUnmounted(
    registerPageState(() => ({
      kind: 'list',
      entity: String(entity),
      rows: displayItems.value.length,
      total: totalRecords.value,
      page: page.value,
      pageSize: pageSize.value,
      sort: sortField.value ? { field: sortField.value, order: sortOrder.value < 0 ? 'desc' : 'asc' } : null,
      search: searchQuery.value,
      filters: activeFilters(filterValues.value as Record<string, unknown>),
      selected: selected.value.length,
      loading: loading.value,
    }))
  )

  // Reload when this entity changed outside the session (#1888 lot D).
  //
  // Only fires for entities the app declared in sse.entities, so an app with
  // no live backend is untouched. The reload preserves selection: a list
  // refreshing under someone mid-bulk-action must not silently empty their
  // checkboxes — the rows are re-matched by key, and anything that vanished
  // server-side simply drops out.
  useLiveEntity(entity, manager, async () => {
    const keptKeys = new Set(
      selected.value.map((item) => (item as Record<string, unknown>)[resolvedDataKey])
    )

    await loadItems({}, { force: true })

    if (keptKeys.size) {
      selected.value = items.value.filter((item) =>
        keptKeys.has((item as Record<string, unknown>)[resolvedDataKey])
      ) as T[]
    }
  }, { screen: 'list' })

  // ============ UTILITIES ============
  // Browser-locale by default (unified policy — see utils/formatters).
  function formatDate(
    dateStr: string | null | undefined,
    options: Intl.DateTimeFormatOptions = {}
  ): string {
    return formatDateOnly(dateStr, options)
  }

  // ============ STANDARD ACTIONS ============

  function addViewAction(options: Partial<ActionConfig> = {}): void {
    addAction('view', {
      icon: 'pi pi-eye',
      tooltip: () => tOr('core.actions.view', 'View'),
      onClick: options.onClick || goToShow,
      ...options,
    })
  }

  function addEditAction(options: Partial<ActionConfig> = {}): void {
    addAction('edit', {
      icon: 'pi pi-pencil',
      tooltip: () => tOr('core.actions.edit', 'Edit'),
      onClick: options.onClick || goToEdit,
      visible: (row) => manager.canUpdate(row),
      ...options,
    })
  }

  function addDeleteAction(options: Partial<ActionConfig> & { labelField?: string } = {}): void {
    const labelField = options.labelField || 'name'
    addAction('delete', {
      icon: 'pi pi-trash',
      tooltip: () => tOr('core.actions.delete', 'Delete'),
      severity: 'danger',
      onClick: (row) => confirmDelete(row, labelField),
      visible: (row) => manager.canDelete(row),
      ...options,
    })
  }

  // ============ BULK ACTIONS DETECTION ============

  const hasBulkActions = computed(() => {
    for (const [, action] of headerActionsMap.value) {
      if (action.visible && typeof action.visible === 'function') {
        const wouldShow = action.visible({ hasSelection: true, selectionCount: 1, deleting: false })
        const wouldHide = action.visible({
          hasSelection: false,
          selectionCount: 0,
          deleting: false,
        })
        if (wouldShow && !wouldHide) {
          return true
        }
      }
    }
    return false
  })

  /** A filter's field label: the catalogue's, the field's, else its humanized name (#4692) */
  function filterFieldLabel(name: string): string {
    const trace = kernelI18n?.resolve(`entities.${entity}.fields.${name}`)
    if (trace?.hit && typeof trace.result === 'string') return trace.result
    const declared = (manager.getFieldConfig?.(name) as { label?: string } | null | undefined)?.label
    return declared || humanizeFieldName(name)
  }

  // ============ REFRESH (#5462) ============
  // Shown by default; the list's `refresh`, else the app's `features.lists.refresh`, say otherwise
  const refreshable = config.refresh ?? listFeatures?.lists?.refresh ?? true

  /**
   * The rows read again, past the entity's cache: the page, the filters, the
   * search and the sort as they are. One at a time: a call while one runs
   * waits for it.
   */
  let refreshRun: Promise<void> | null = null
  function refresh(): Promise<void> {
    if (refreshRun) return refreshRun
    refreshing.value = true
    refreshRun = loadItems({}, { force: true }).finally(() => {
      refreshing.value = false
      refreshRun = null
    })
    return refreshRun
  }

  // ============ LIST PAGE PROPS ============

  // The same filter, the same object (#5753): the props are rebuilt whenever
  // anything on the list moves (a filter's options arriving, the rows, the
  // page), and a new object for every filter repainted every select of the bar
  const shownFilters = new Map<string, FilterConfig>()
  let lastShownFilters: FilterConfig[] = []
  const sameOption = (a: unknown, b: unknown): boolean => {
    if (a === b) return true
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false
    const ka = Object.keys(a as object)
    const rb = b as Record<string, unknown>
    return ka.length === Object.keys(rb).length && ka.every((k) => (a as Record<string, unknown>)[k] === rb[k])
  }
  const sameValue = (a: unknown, b: unknown): boolean =>
    a === b || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((o, i) => sameOption(o, b[i])))
  function sameFilter(a: FilterConfig, b: FilterConfig): boolean {
    const ra = a as unknown as Record<string, unknown>
    const rb = b as unknown as Record<string, unknown>
    const keys = Object.keys(ra)
    return keys.length === Object.keys(rb).length && keys.every((k) => sameValue(ra[k], rb[k]))
  }
  function stableFilters(next: FilterConfig[]): FilterConfig[] {
    const out = next.map((f) => {
      const prev = shownFilters.get(f.name)
      if (prev && sameFilter(prev, f)) return prev
      shownFilters.set(f.name, f)
      return f
    })
    if (out.length === lastShownFilters.length && out.every((f, i) => f === lastShownFilters[i])) return lastShownFilters
    lastShownFilters = out
    return out
  }

  const listProps = computed<ListPageProps>(() => ({
    title: manager.labelPlural,
    entity,
    searchLabel: hasActiveFilters.value ? (filterText() ?? null) : null,
    subtitle: config.subtitle !== undefined ? config.subtitle : (manager.description ?? null),
    headerActions: headerActions.value,
    cards: cards.value,
    columns: columns.value,
    items: displayItems.value,
    loading: loading.value,
    dataKey: resolvedDataKey,
    rowBand: (config.rowBand as ((row: unknown) => boolean) | undefined) ?? null,
    rowBandPosition: config.rowBandPosition ?? 'below',
    refreshable,
    refreshing: refreshing.value,
    progressiveRows: progressiveRows.value,
    paginator: !listTree,
    tree: listTree ? listTree.view.value : null,
    selected: selected.value,
    selectable: hasBulkActions.value,
    lazy: true,
    totalRecords: totalRecords.value,
    rows: pageSize.value,
    // Where the paginator sits (#2145). Derived from `page` rather than held
    // separately, so the highlighted page and the rows on screen cannot
    // disagree — which is exactly what they did while this was unbound.
    first: (page.value - 1) * pageSize.value,
    rowsPerPageOptions,
    sortField: sortField.value,
    sortOrder: sortOrder.value,
    searchQuery: searchQuery.value,
    searchPlaceholder: searchConfig.value.placeholder || tOr('core.placeholders.search', 'Search...'),
    // Static options translate as the field's do (#4686); the automatic
    // placeholder and "All …" follow the locale (#4692)
    filters: stableFilters(filters.value.map((f) => {
      const auto = f as typeof f & { _autoPlaceholder?: boolean }
      const label = auto._autoPlaceholder ? filterFieldLabel(f.name) : null
      const options = Array.isArray(f.options)
        ? (translateOptions(kernelI18n, entity, f.name, f.options as LabeledOption[]) as LabeledOption[]).map((o) =>
            (o as LabeledOption & { _autoAll?: boolean })._autoAll ? { ...o, label: tOr('core.filters.all', 'All {field}', { field: filterFieldLabel(f.name) }) } : o
          )
        : f.options
      return { ...f, ...(label ? { placeholder: label } : {}), options: options as typeof f.options }
    })),
    filterValues: filterValues.value,
    isFilterAtDefault,
    getActions,
    hasRowTapAction: hasRowTapAction.value,
  }))

  const listEvents: ListPageEvents = {
    'update:selected': (value) => {
      selected.value = value as T[]
    },
    'update:searchQuery': (value) => {
      searchQuery.value = value
    },
    'update:filterValues': updateFilters,
    page: onPage,
    sort: onSort,
    'row-click': onRowClick,
    refresh: () => void refresh(),
  }

  return {
    // Manager access
    manager,

    // Parent chain
    parentConfig: parentConfigComputed,
    parentId,
    parentData,
    parentLoading,
    parentChain,
    parentPage,

    // State
    items,
    displayItems,
    loading,
    selected,
    deleting,

    // Pagination
    page,
    pageSize,
    totalRecords,
    rowsPerPageOptions,
    sortField,
    sortOrder,
    onPage,
    onSort,

    // Search
    searchQuery,
    searchConfig,
    setSearch,

    // Columns
    columns,
    column,
    addColumn,
    generateColumns,
    removeColumn,
    updateColumn,

    // Header Actions
    headerActions,
    addHeaderAction,
    removeHeaderAction,
    getHeaderActions,
    addCreateAction,
    addBulkDeleteAction,
    addBulkStatusAction,
    hasBulkActions,

    // Cards
    cards,
    addCard,
    updateCard,
    removeCard,

    // Filters
    filters,
    filterValues,
    filteredItems,
    fromCache,
    addFilter,
    removeFilter,
    setFilterOptions,
    setFilterValue,
    updateFilters,
    clearFilters,
    isFilterAtDefault,
    hasActiveFilters,
    loadFilterOptions,
    initFromRegistry,
    restoreFilters,

    // Actions
    addAction,
    removeAction,
    getActions,
    getRowActions,
    addViewAction,
    addEditAction,
    addDeleteAction,

    // Permissions
    canCreate,
    canDelete,
    canEditRow,
    canDeleteRow,

    // Data
    loadItems,
    refresh,
    refreshing,

    // Navigation
    goToCreate,
    goToEdit,
    goToShow,
    startRun,

    // Mobile row tap
    isMobile,
    hasRowTapAction,
    getPrimaryRowAction,
    onRowClick,

    // Delete
    deleteItem,
    confirmDelete,
    bulkDelete,
    confirmBulkDelete,
    hasSelection,
    selectionCount,

    // Utilities
    formatDate,
    toast,
    confirm,
    router,

    // ListPage integration
    tree: listTree,
    props: listProps,
    events: listEvents,
  }
}
