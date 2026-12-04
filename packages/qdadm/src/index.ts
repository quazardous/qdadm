/**
 * qdadm - Vue 3 Admin Dashboard Framework
 *
 * A framework for building admin dashboards with Vue 3, PrimeVue, and Vue Router.
 */

// Version (from package.json)
import pkg from '../package.json'
export const version: string = (pkg as { version: string }).version

// ════════════════════════════════════════════════════════════════════════════
// KERNEL (simplified bootstrap) - Module, Kernel, KernelContext, SignalBus, etc.
// ════════════════════════════════════════════════════════════════════════════
export { Kernel } from './kernel/Kernel'
export type {
  AuthAdapter,
  AppConfig,
  Features,
  Pages,
  LayoutComponents,
  PrimeVueConfig,
  SecurityConfig,
  SSEConfig,
  DebugBarConfig,
  NotificationsConfig,
  HomeRoute,
  KernelOptions,
} from './kernel/Kernel'
export { SignalBus, createSignalBus, SIGNALS, SIGNAL_ACTIONS, buildSignal } from './kernel/SignalBus'
export type { SignalBusOptions, SignalAction, EntitySignalPayload } from './kernel/SignalBus'
export { EventRouter, createEventRouter } from './kernel/EventRouter'
export type {
  SignalTarget,
  RouteContext,
  RouteCallback,
  RouteTarget,
  RoutesConfig,
  EventRouterOptions,
} from './kernel/EventRouter'
export { SSEBridge, createSSEBridge, SSE_SIGNALS } from './kernel/SSEBridge'
export type { SSEBridgeOptions } from './kernel/SSEBridge'
export { useLiveEntity } from './composables/useLiveEntity'
export type { UseLiveEntityOptions } from './composables/useLiveEntity'
export type { LiveEntityPolicy, LiveUpdateEntry, LiveRefreshRule, LiveRefreshPolicy, RevealOnceConfig, CreateRevealingResult } from './entity/EntityManager.types'
export { LiveEntityRouter, createLiveEntityRouter } from './kernel/LiveEntityRouter'
export type {
  LiveEntityRouterOptions,
  LiveEntityAction,
  LiveEntitiesDeclaration,
  LiveOrchestratorLike,
} from './kernel/LiveEntityRouter'
export { Module } from './kernel/Module'
export { KernelContext, createKernelContext } from './kernel/KernelContext'
export type {
  NavItem,
  ZoneOptions,
  BlockConfig,
  RouteOptions,
  CrudPages,
  CrudOptions,
  ChildPageOptions,
  UserEntityOptions,
  PermissionMeta,
  PermissionOptions,
} from './kernel/KernelContext'
export {
  ModuleLoader,
  createModuleLoader,
  ModuleNotFoundError,
  CircularDependencyError,
  ModuleLoadError,
} from './kernel/ModuleLoader'
export type {
  ModuleContext,
  ModuleLike,
  ObjectModuleDefinition,
  ModuleClassConstructor,
  LegacyInitApi,
  LegacyInitFunction,
  ModuleDefinition,
} from './kernel/ModuleLoader'

// ════════════════════════════════════════════════════════════════════════════
// PLUGIN (manual bootstrap)
// ════════════════════════════════════════════════════════════════════════════
export {
  createQdadm,
  type QdadmOptions,
  type QdadmPlugin,
  type ToastService,
  type AuthAdapter as PluginAuthAdapter,
  type AppConfig as PluginAppConfig,
  type FeaturesConfig,
  type ModulesConfig,
} from './plugin'

// ════════════════════════════════════════════════════════════════════════════
// ENTITY (EntityManager, storage adapters, auth adapters)
// ════════════════════════════════════════════════════════════════════════════
export {
  EntityManager,
  createEntityManager,
  type EntityManagerOptions,
  type EntityBadge,
  type SeverityDescriptor,
  type SeverityMapValue,
  type SeverityMap,
  type RoutingContext,
  type StorageResolution,
  type ResolvedStorage,
  type PresaveContext,
  type PostsaveContext,
  type PredeleteContext,
  type QueryOptions,
  type WhitelistContext,
  type CacheInfo,
} from './entity/EntityManager'

// Structural manager/orchestrator views (#1253) — the implementer's minimum
// that composables consume; import these to type manager-likes and test doubles.
export type {
  EntityManagerBase,
  EntityManagerPermissions,
  EntityManagerRead,
  EntityManagerCrud,
  EntityManagerLike,
  OrchestratorLike,
} from './entity/EntityManager.interface'

// Re-export core entity types
export type {
  EntityRecord,
  ListParams,
  ListResult,
  FieldConfig,
  ChildConfig,
  ParentConfig,
  RelationConfig,
  NavConfig,
  StorageCapabilities,
  // PrimeVue severity union (#1281) — type ActionConfig/badge literals against
  // this instead of bare strings.
  ButtonSeverity,
} from './types'

// Manager Factory
export {
  managerFactory,
  defaultManagerResolver,
  createManagerFactory,
  createManagers,
  type ManagerConfig,
  type ManagerFactoryContext,
  type ManagerResolver,
} from './entity/factory'

// Storage adapters
export * from './entity/storage/index'

// Entity auth adapters
export * from './entity/auth'

// ════════════════════════════════════════════════════════════════════════════
// SESSION AUTH (user authentication)
// ════════════════════════════════════════════════════════════════════════════
export { LocalStorageSessionAuthAdapter } from './auth'
export { safeRedirect } from './auth/safeRedirect'
export { OAuthCodeAdapter, createOAuthCodeAdapter, GoogleOAuthAdapter, createGoogleOAuthAdapter, createPkceChallenge } from './auth'
export type {
  OAuthCodeAdapterOptions,
  GoogleOAuthAdapterOptions,
  OAuthExchangePayload,
  PkceChallenge,
} from './auth'
export type {
  LoginCredentials,
  SessionData,
  ISessionAuthAdapter,
  AuthUser as SessionAuthUser,
} from './auth'

// ════════════════════════════════════════════════════════════════════════════
// ORCHESTRATOR
// ════════════════════════════════════════════════════════════════════════════
export * from './orchestrator/index'

/**
 * Typed manager registry (#1253) — augment it from your app to make
 * `getManager()` / `useEntity()` return your concrete EntityManager
 * subclasses instead of `EntityManager<EntityRecord>`:
 *
 * ```ts
 * declare module '@quazardous/qdadm' {
 *   interface QdadmManagerRegistry {
 *     bots: BotsManager
 *     botPools: BotPoolsManager
 *   }
 * }
 * ```
 *
 * Entity names not declared here keep the current fallback behavior.
 *
 * NOTE: deliberately declared in this file (not re-exported from a
 * sub-module) — TypeScript module augmentation does not merge through
 * re-export aliases, and consumers augment '@quazardous/qdadm', which
 * resolves here.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface QdadmManagerRegistry {}

// ════════════════════════════════════════════════════════════════════════════
// COMPOSABLES (excluding types that conflict with other modules)
// ════════════════════════════════════════════════════════════════════════════
export { useBareForm, type UseBareFormOptions, type UseBareFormReturn } from './composables/useBareForm'
export {
  useBreadcrumb,
  type UseBreadcrumbOptions,
  type UseBreadcrumbReturn,
  type BreadcrumbDisplayItem,
} from './composables/useBreadcrumb'
export {
  useSemanticBreadcrumb,
  computeSemanticBreadcrumb,
  type SemanticBreadcrumbItem,
} from './composables/useSemanticBreadcrumb'
export { useDirtyState, type UseDirtyStateReturn } from './composables/useDirtyState'
export {
  useEntityItemFormPage,
  useEntityItemFormPage as useFormPageBuilder,
  type UseEntityItemFormPageOptions,
  type UseEntityItemFormPageReturn,
  type FieldDefinition,
  type ResolvedFieldConfig,
  type ActionConfig as FormActionConfig,
  type FormPageProps,
  type FormPageEvents,
} from './composables/useEntityItemFormPage'
export * from './composables/useJsonSyntax'
export {
  useListPage,
  PAGE_SIZE_OPTIONS,
  FILTER_TYPES,
  type UseListPageOptions,
  type UseListPageReturn,
  type ColumnConfig,
  type FilterConfig,
  type FilterOptions,
  type FilterType,
  type FilterChoice,
  type FilterChoiceBadge,
  type FilterLabel,
  type FilterSearchContext,
  type ActionConfig as ListActionConfig,
  type ResolvedAction,
  type HeaderActionConfig,
  type ResolvedHeaderAction,
  type CardConfig,
  type SearchConfig,
  type ListPageProps,
  type ListPageEvents,
  type BulkStatusActionReturn,
} from './composables/useListPage'
// A list as a tree (#5639)
export {
  buildListTree,
  branchKeys,
  expandedFor,
  draftListTree,
  withinOpenLimit,
  walkListTree,
  type ListTreeOptions,
  type ListTreeBadge,
  type ListTreeNode,
  type ListTreeView,
  type ListTreeDrafts,
  type UseListTreeReturn,
} from './composables/useListPage.tree'
export {
  useProgressiveRows,
  progressiveLot,
  PROGRESSIVE_ROWS_LOT,
  PROGRESSIVE_ROWS_ABOVE,
  type ProgressiveRowsOptions,
  type ProgressiveRowsReturn,
} from './composables/useProgressiveRows'
export {
  usePageTitle,
  type UsePageTitleReturn,
  type TitleParts,
  type TitleInput,
} from './composables/usePageTitle'
export { useFormatBytes } from './composables/useFormatBytes'
export { useApp, type UseAppReturn } from './composables/useApp'
export { useAuth, type UseAuthReturn } from './composables/useAuth'
export { useUserBox, resolveUserAvatar, isExternalUserLink, type UseUserBoxReturn, type UserAvatarResolver, type UserBoxUser } from './composables/useUserBox'
export { useSecurity, type UseSecurityReturn } from './composables/useSecurity'
export {
  useEntityItemPage,
  type UseEntityItemPageOptions,
  type UseEntityItemPageReturn,
  // ParentConfig already exported from types
} from './composables/useEntityItemPage'
export {
  useEntityItemShowPage,
  useEntityItemShowPage as useShowPageBuilder,
  type UseEntityItemShowPageOptions,
  type UseEntityItemShowPageReturn,
  type FieldDefinition as ShowFieldDefinition,
  type ResolvedFieldConfig as ShowResolvedFieldConfig,
  type ActionConfig as ShowActionConfig,
  type ShowActionContext,
  type ActionItemConfig as ShowActionItemConfig,
  type ResolvedActionItem as ShowResolvedActionItem,
  type LazyActionConfig as ShowLazyActionConfig,
  type ShowPageProps,
  type ShowPageEvents,
} from './composables/useEntityItemShowPage'
export {
  useNavContext,
  type UseNavContextOptions,
  type UseNavContextReturn,
  type NavChainSegment,
  type NavChainType,
  type BreadcrumbItem,
  type NavLinkItem,
  type BreadcrumbModeToggle,
} from './composables/useNavContext'
export {
  useNavigation,
  type UseNavigationReturn,
  type SettingsMenuLook,
  type NavSection,
  // NavItem already exported from kernel
} from './composables/useNavigation'
export { useSettingsMenu, SETTINGS_MENU_IDS, type UseSettingsMenuReturn } from './composables/useSettingsMenu'
export { useLayoutReorder, type LayoutReorderOptions, type UseLayoutReorderReturn } from './composables/useLayoutReorder'
export { SETTINGS_HOME_ROUTE, type SettingsBreadcrumb } from './kernel/settingsHome'
export { useEdgeBar, badgeCount, resetEdgeBar, type EdgeBarConfig, type EdgeContext, type EdgePanelDef, type UseEdgeBarReturn } from './edge/edgeBar'
export {
  useUnsavedChangesGuard,
  type UseUnsavedChangesGuardOptions,
  type UseUnsavedChangesGuardReturn,
  type GuardDialogState,
} from './composables/useUnsavedChangesGuard'
export { useGuardDialog, type GuardDialog } from './composables/useGuardStore'
export { useSignals } from './composables/useSignals'
export {
  useZoneRegistry,
  type UseZoneRegistryReturn,
  type ZoneDefinition,
  type ZoneInfo,
  // BlockConfig & ZoneRegistry exported from zones
} from './composables/useZoneRegistry'
export { useHooks } from './composables/useHooks'
export {
  useLayoutResolver,
  createLayoutComponents,
  layoutMeta,
  LAYOUT_TYPES,
  type UseLayoutResolverOptions,
  type UseLayoutResolverReturn,
  type LayoutType,
  type LayoutComponentsMap,
  type LayoutComponentsInput,
  type LayoutMeta,
} from './composables/useLayoutResolver'
export { useSSEBridge, type UseSSEBridgeReturn } from './composables/useSSEBridge'
export {
  useLogStream,
  type LogSource,
  type LogLine,
  type LogEntry,
  type LogChunkLine,
  type LogPollResult,
  type LogPushApi,
  type LogStreamStatus,
  type UseLogStreamOptions,
  type UseLogStreamReturn,
} from './composables/useLogStream'
export {
  useAsyncRead,
  readErrorMessage,
  type UseAsyncReadOptions,
  type UseAsyncReadReturn,
} from './composables/useAsyncRead'

// Route-state persistence (#2146) — where a route remembers what it shows.
export {
  UrlPersister,
  isRouteStatePersister,
  resolveRouteStatePersister,
  createRouteStatePersisterFactory,
  type RouteStatePersister,
  type RouteStateScope,
  type RouteStatePersisterSpec,
  type RouteStatePersisterFactory,
  type UrlPersisterOptions,
  dottedKeyLocator,
  namespacedKeyLocator,
  type RouteStateKeyLocator,
} from './routeState'
export {
  useDeferred,
  useDeferredValue,
  DEFERRED_INJECTION_KEY,
  type UseDeferredValueReturn,
} from './composables/useDeferred'
export {
  useInfoBanner,
  provideBannerStore,
  createBannerStore,
  type Banner,
  type BannerOptions,
  type BannerSeverity,
  type BannerStore,
} from './composables/useInfoBanner'
export {
  useAppBanner,
  getAppBannerStore,
  createAppBannerStore,
  type AppBannerMessage,
  type AppBannerSeverity,
  type AppBannerConfig,
  type AppBannerInput,
  type AppBannerEntry,
  type AppBannerStore,
  type UseAppBannerReturn,
} from './composables/useAppBanner'
export {
  useCardsArrangement,
  reconcileArrangement,
  defaultArrangement,
  effectiveCards,
  addInstance,
  removeInstance,
  setSize,
  addSection,
  renameSection,
  removeSection,
  setSection,
  cardSizes,
  cardSpan,
  cardRows,
  cardSize,
  cardSizeParts,
  normalizeCardSize,
  CARD_SIZES,
  CARD_MAX,
  CARD_LIMIT,
  cardBounds,
  sizesWithin,
  boundCardSizes,
  shownItems,
  setParams,
  reconcileLayout,
  moveItem,
  setShown,
  DASHBOARD_PROFILE,
  BAR_PROFILE,
  type LayoutProfile,
  type CardSizeBounds,
  localArrangementStorage,
  type CardInstance,
  type CardsSection,
  type CardsSectionGroup,
  type CardsArrangementStorage,
  type UseCardsArrangementOptions,
  type CardDef,
  type CardsArrangement,
  type CardsGroups,
  type UseCardsArrangementReturn,
} from './composables/useCardsArrangement'
export { configureDashboards, getDashboardsConfig, resetDashboards, type DashboardsOptions } from './dashboard/dashboardConfig'
export {
  useUserImpersonator,
  type UseUserImpersonatorOptions,
  type UseUserImpersonatorReturn,
  type UserRecord,
} from './composables/useUserImpersonator'
export {
  useOptionsLookup,
  type UseOptionsLookupConfig,
  type UseOptionsLookupReturn,
  type OptionsLookupItem,
  type OptionsDisplayMode,
} from './composables/useOptionsLookup'
export {
  useApiClient,
  resolveApiClient,
  API_CLIENT_INJECTION_KEY,
  type ApiClientSource,
} from './api/apiClient'
export {
  sortItems,
  filterItems,
  searchItems,
  paginate,
  defaultGenerateId,
  nullSortRank,
  type SortOrder,
  type FilterItemsOptions,
  type NullSortMode,
  type SortItemsOptions,
} from './query/clientFilter'
export { useChildPage, type UseChildPageReturn } from './composables/useChildPage'
export { useSidebarState, SIDEBAR_COLLAPSED_KEY } from './composables/useSidebarState'

// ════════════════════════════════════════════════════════════════════════════
// COMPONENTS
// ════════════════════════════════════════════════════════════════════════════
export * from './components/index'

// Cards (#5339): the envelope, the registration with sheet and schema, the
// gallery, and the generic cards (metric, queue, goal, bullet)
export * from './cards/index'
export * from './run/index'
export * from './favorites/index'
export * from './board/index'
export * from './domain/index'
export { useTaskRunner, taskAction } from './tasks/useTaskRunner'
export { useTaskNotifications, useTaskTrayVisible, type TasksConfig } from './tasks/useTaskNotifications'
export {
  SessionsModule,
  createSessionsModule,
  getSessionsRuntime,
  sinceText,
  SESSIONS_BANNER_ID,
  type SessionsModuleOptions,
  type SessionsLabel,
} from './sessions/SessionsModule'
export {
  restSessionsAdapter,
  type SessionsAdapter,
  type SessionPresence,
  type SessionInfo,
  type SessionHistoryEntry,
  type RestSessionsAdapterOptions,
} from './sessions/sessionsAdapter'
export { createPresence, tabId, type Presence, type PresenceOptions } from './sessions/presence'
export {
  configureTasks,
  getTaskUi,
  resolveTaskUi,
  TASK_DIALOG_DEFAULTS,
  TASK_LOG_DEFAULTS,
  type TaskLogPatterns,
  type TaskDialogOptions,
  type TaskDialogSlotName,
  type TaskUiOptions,
} from './tasks/taskUi'
export {
  getTaskStore,
  registerTaskKind,
  type TaskRun,
  type TaskStatus,
  type TaskKind,
  type TaskFollow,
  type TaskConfirm,
  type RunOptions,
  type SequenceStep,
  type SequenceOptions,
  type TaskInvalidate,
  type SequenceStepStatus,
  type TaskSequence,
  type TaskSequenceStep,
} from './tasks/taskStore'
export {
  TASK_PHASE_STATE_ICONS,
  formatPhaseDuration,
  linesOfPhase,
  phaseLabel,
  phasesMarkedIn,
  phaseSteps,
  type TaskPhase,
  type TaskPhasesData,
  type TaskPhaseState,
  type TaskPhasesSource,
} from './tasks/taskPhases'

// ════════════════════════════════════════════════════════════════════════════
// MODULE SYSTEM (excluding types that conflict)
// ════════════════════════════════════════════════════════════════════════════
export {
  registry,
  initModules,
  setSectionOrder,
  getRoutes,
  getNavSections,
  alterMenuSections,
  isMenuAltered,
  getRouteFamilies,
  getEntityConfigs,
  getEntityConfig,
  getSiblingRoutes,
  getChildRoutes,
  isRouteInFamily,
  resetRegistry,
  type ModuleRouteMeta,
  type ModuleRoute,
  type NavItemWithSection,
  type AddRoutesOptions,
  type EntityConfig,
  type ModuleInitContext,
  type ModuleInitFunction,
  type InitModulesOptions,
  type MenuAlterContext,
  type ItemTabsOptions,
  // ParentConfig, NavItem, NavSection, ModuleDefinition - already exported
} from './module/moduleRegistry'

// ════════════════════════════════════════════════════════════════════════════
// ZONES (ZoneRegistry class and zone constants)
// ════════════════════════════════════════════════════════════════════════════
export {
  ZoneRegistry,
  createZoneRegistry,
  type BlockOperation,
  type WrapperInfo,
  type ZoneConfig,
  type ZoneDefineOptions,
  type ZoneListInfo,
  type ZoneDetailInfo,
  type ZoneInspection,
  type ZoneRegistryOptions,
  type BlockCard,
  type CardSizeName,
  // BlockConfig - already exported from kernel
} from './zones/ZoneRegistry'
export {
  ZONES,
  LAYOUT_ZONES,
  LIST_ZONES,
  FORM_ZONES,
  DASHBOARD_ZONES,
  registerStandardZones,
  getStandardZoneNames,
} from './zones/zones'

// ════════════════════════════════════════════════════════════════════════════
// CHAIN (active navigation stack)
// ════════════════════════════════════════════════════════════════════════════
export * from './chain/index'

// ════════════════════════════════════════════════════════════════════════════
// HOOKS
// ════════════════════════════════════════════════════════════════════════════
export * from './hooks/index'

// ════════════════════════════════════════════════════════════════════════════
// DEFERRED (async service loading)
// ════════════════════════════════════════════════════════════════════════════
export * from './deferred/index'

// ════════════════════════════════════════════════════════════════════════════
// CORE (extension helpers)
// ════════════════════════════════════════════════════════════════════════════
export * from './core/index'

// ════════════════════════════════════════════════════════════════════════════
// QUERY (MongoDB-like filtering)
// ════════════════════════════════════════════════════════════════════════════
export * from './query/index'

// ════════════════════════════════════════════════════════════════════════════
// UTILS
// ════════════════════════════════════════════════════════════════════════════
export * from './utils/index'

// ════════════════════════════════════════════════════════════════════════════
// TOAST (signal-based notifications)
// ════════════════════════════════════════════════════════════════════════════
export * from './toast/index'

// ════════════════════════════════════════════════════════════════════════════
// NOTIFICATIONS (optional notification panel)
// ════════════════════════════════════════════════════════════════════════════
export * from './notifications/index'

// ════════════════════════════════════════════════════════════════════════════
// DEBUG - NOT exported here to enable tree-shaking.
// Import from '@quazardous/qdadm/debug' separately when needed:
//   import { debugBar, DebugModule } from '@quazardous/qdadm/debug'
// ════════════════════════════════════════════════════════════════════════════

// ════════════════════════════════════════════════════════════════════════════
// I18N (schema-derived keys, pluggable providers, signal-driven locale)
// ════════════════════════════════════════════════════════════════════════════
export {
  I18n,
  MessagesRegistry,
  Resolver,
  snakeCaseToTitle,
  InlineTranslationProvider,
  defineStrategy,
  resolveStrategy,
  STRATEGIES,
  LazyTranslationProvider,
  IncrementalDomainProvider,
  isDomainAwareProvider,
  createYamlLoader,
  createDefaultCoreProvider,
  useI18n,
  I18N_INJECTION_KEY,
} from './i18n'
export type {
  AliasPattern,
  CoreMessages,
  EntityMessages,
  I18nDeps,
  I18nOptions,
  KeyStrategy,
  KeyStrategyName,
  MessagesBundle,
  MessagesNode,
  NavMessages,
  ResolveStep,
  ResolveTrace,
  TranslateParams,
  TranslationProvider,
} from './i18n'

// ════════════════════════════════════════════════════════════════════════════
// ASSETS
// ════════════════════════════════════════════════════════════════════════════
export { default as qdadmLogo } from './assets/logo.svg'
