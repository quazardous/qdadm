/**
 * Kernel - Type definitions
 *
 * Extracted from Kernel.ts for maintainability.
 */
import type { EdgeBarConfig } from '../edge/edgeBar'
import type { Component } from 'vue'
import type { RouteLocationRaw, RouteMeta, RouteRecordRaw } from 'vue-router'
import type { SignalBus } from './SignalBus'
import type { RoutesConfig } from './EventRouter'
import type { EntityManager } from '../entity/EntityManager'
import type { EntityAuthAdapter } from '../entity/auth/EntityAuthAdapter'
import type { RoleProvider } from '../security/RolesProvider'
import type { GrantJudge } from '../entity/auth/SecurityChecker'
import type { I18nOptions } from '../i18n/types'
import type { ApiClientSource } from '../api/apiClient'
import type { RunKeys } from '../run/run'
import type { DomainResolver } from '../domain/registry'
import type { RouteStatePersister } from '../routeState'
import type { UserAvatarResolver } from '../composables/useUserBox'
import type { AppBannerConfig } from '../composables/useAppBanner'

/**
 * Auth adapter interface (app-level authentication)
 */
export interface AuthAdapter {
  isAuthenticated(): boolean
  getToken?(): string | null
  logout?(): void
  connectSignals?(signals: SignalBus): () => void
  // NOTE: no string index signature here — class instances (e.g. a
  // LocalStorageSessionAuthAdapter subclass, the documented pattern) do not
  // satisfy implicit index signatures and would stop being assignable (#1387).
}

/**
 * Debug module interface
 */
export interface DebugModule {
  getBridge?(): unknown
  [key: string]: unknown
}

/**
 * App configuration
 */
export interface AppConfig {
  name?: string
  shortName?: string
  version?: string
  logo?: string
  theme?: string
  /** The signed-in user's profile page, an app route or an absolute URL: the sidebar name and avatar link to it, the glyph logs out (#4157). */
  userRoute?: RouteLocationRaw | string
  /** The sidebar avatar picture; default `user.avatar` or `user.avatarUrl`, initials when none (#4157). */
  userAvatar?: UserAvatarResolver
  /** The strip above the layout and the login page: one message, a list, or a function returning either (#4200). */
  banner?: AppBannerConfig
  /** A click on the sidebar version runs it, e.g. to open the app's what's new (#5445); the version becomes a button */
  versionAction?: () => void
  /** Or the sidebar version leads there (#5445); the version becomes a link */
  versionTo?: RouteLocationRaw
  /** The clickable version's accessible name and tooltip; default "What's new (v…)" from the catalogue */
  versionLabel?: string
}

/**
 * Feature toggles
 */
export interface Features {
  auth?: boolean
  poweredBy?: boolean
  /**
   * The settings menu behind the gear (#5401): who sees it, beyond the
   * permissions of its entries; its name and icon
   */
  settingsMenu?: {
    visible?: (user: unknown) => boolean
    label?: string
    icon?: string
    /** Whole sections that belong to it (a module's own, say 'Security'), as declared, before i18n */
    sections?: string[]
    /** A "← Menu" row at its head (#5410); off by default: the gear goes back */
    back?: boolean
    /** `true`: no section titles (#5410); drawn by default, even a lone one's (#5418) */
    flat?: boolean
    /** Its own colours, `--qd-settings-menu-*` (#5410); `false` keeps the main menu's */
    tone?: boolean
    /**
     * The settings home (#5500): `true` mounts qdadm's own (the menu's
     * entries as cards, by section) as `settings-home`; a route name, the
     * app's own page. A first row of the menu leads to it, and every settings
     * page's breadcrumb starts from it.
     */
    home?: boolean | string
    /** After Home, on a settings page (#5500): `'section'` (default) the settings then the section, `'home'` the settings only, `false` nothing */
    breadcrumb?: 'section' | 'home' | false
  }
  /**
   * The favourites' look (#5402): the symbol, filled once a favourite; where a
   * list's search bookmark goes; the text beside the icons or not
   */
  favorites?: { icon?: string; iconActive?: string; saveSearch?: 'filters' | 'header' | false; labels?: boolean }
  /**
   * The edge bar (#5506): a thin bar on an edge of the layout, its tabs
   * hooked onto it, a panel over the content. `panels(context)` gives the
   * panels for the page's context (the stack, the route, the user), called
   * again whenever it changes: global ones always, contextual ones in theirs
   */
  edgeBar?: EdgeBarConfig
  /**
   * Entity lists, for every list that does not say otherwise: `refresh: false`
   * hides the refresh button (#5462); `progressiveRows` is the size of the
   * lots a long page's rows are drawn in, `false` to draw them at once (#5757)
   */
  lists?: { refresh?: boolean; progressiveRows?: number | false }
  /** Every domain bar's look, unless its domain says otherwise (#5396) */
  domainBar?: { look?: 'toolbox' | 'card' | 'ribbon' }
  /**
   * The app's last word on a page's domain (#5412), after the default rule
   * (meta.domain, ?domain=, the entity, the module): a domain's name, `null`
   * for none, `undefined` to keep `ctx.fallback`. `ctx.previous` is the
   * domain of the page we come from.
   */
  domainResolver?: DomainResolver
  /** The run bar (#5454): its keys, `{ prev, next, back }`, `null` for none; a run's own `keys` win */
  run?: { keys?: RunKeys }
  [key: string]: unknown
}

/**
 * Page components
 */
export interface Pages {
  layout: Component
  shell?: Component
  login?: Component
  notFound?: Component
}

/**
 * Layout components
 */
export interface LayoutComponents {
  list?: Component | null
  form?: Component | null
  show?: Component | null
  dashboard?: Component | null
  base?: Component | null
  ListLayout?: Component
  FormLayout?: Component
  ShowLayout?: Component
  DashboardLayout?: Component
  BaseLayout?: Component
}

/**
 * PrimeVue configuration
 */
export interface PrimeVueConfig {
  plugin: unknown
  theme?: unknown
  options?: Record<string, unknown>
}

/**
 * Security configuration
 */
export interface SecurityConfig {
  role_hierarchy?: Record<string, string[]>
  role_permissions?: Record<string, string[]>
  role_labels?: Record<string, string>
  entity_permissions?: boolean | string[]
  rolesProvider?: RoleProvider  /**
   * Application-provided judgement (#2225), consulted before the role matrix.
   * `true`/`false` is the verdict, anything else falls through; a judge that
   * throws denies. See docs/security.md.
   */
  grant?: GrantJudge
  /**
   * How long the route guard waits for `grant.ready()` before denying (#2412).
   * Default 10000 ms. Only used when the judge implements `ready()`.
   */
  readyTimeoutMs?: number
}

/**
 * SSE configuration
 */
export interface SSEConfig {
  url: string
  reconnectDelay?: number
  signalPrefix?: string
  autoConnect?: boolean
  withCredentials?: boolean
  tokenParam?: string
  events?: string[]
  /**
   * Entities this backend writes to out of session.
   *
   * The APP declares what it knows about the backend — the backend knows
   * nothing of this config, it only emits. Declaring an entity here routes the
   * stream's `entity:{created,updated,deleted}` frames to that entity's cache
   * invalidation; anything not declared is ignored (a stream carries more than
   * entity mutations). `true` or `'*'` accepts every registered entity.
   *
   * See docs/adr/0009-live-entities.md.
   */
  entities?: string[] | true | '*'
  /**
   * Per-record subscriptions (#2664): a detail page tells the backend which
   * record it shows, so the stream carries that record's changes to this tab.
   *
   * `url` receives `POST {session, entity, id}` when a detail page shows a
   * record, answering `{expires_in}` (seconds); qdadm renews at half of it, and
   * sends `DELETE` with the same body when the page leaves the record. Calls go
   * through the kernel's `apiClient`, with the app's own auth.
   *
   * `session` is a per-tab id qdadm mints and also appends to the stream URL as
   * `sessionParam` (default `'session'`): the stream and the subscriptions name
   * the same tab. Do not put your own session parameter in `url`.
   *
   * The entity must be declared in `entities`, or its frames are dropped before
   * any page sees them. Absent: no subscription, no session parameter.
   */
  subscriptions?: { url: string; sessionParam?: string }
  /**
   * Token appended to the SSE URL as a query parameter.
   *
   * Defaults to the session auth adapter's token. Override it — the function
   * may be async — when that durable credential must not reach an access log:
   * return a short-lived, single-use ticket fetched per connect instead. Pass
   * `null` to send no token at all (e.g. cookie auth with `withCredentials`).
   */
  getToken?: (() => string | null | Promise<string | null>) | null
  /**
   * Signal that triggers a connect. Defaults to `'auth:login'`;
   * `null` disables the auth coupling.
   */
  connectOnSignal?: string | null
  /**
   * Signal that triggers a disconnect. Defaults to `'auth:logout'`;
   * `null` disables the auth coupling.
   */
  disconnectOnSignal?: string | null
}

/**
 * Debug bar configuration
 */
export interface DebugBarConfig {
  module?: new (options: unknown) => unknown
  component?: Component
  enabled?: boolean
  _kernelManaged?: boolean
  /**
   * Optional shared `DebugBridge` to register qdadm collectors onto.
   * When provided, the host shell owns the bridge (collectors from
   * other frameworks like qdcms can be added too) and is responsible
   * for calling `bridge.install(mergedCtx)` once everything is
   * registered. Without it, the DebugModule creates and installs its
   * own bridge as before.
   */
  bridge?: unknown
  [key: string]: unknown
}

/**
 * Notifications configuration
 */
export interface NotificationsConfig {
  enabled?: boolean
  maxNotifications?: number
  /** Keep level per severity (#2677). Default: success and info `short`, warn and error `long`. */
  keep?: Partial<Record<'success' | 'info' | 'warn' | 'error', 'none' | 'short' | 'long'>>
  /** How long a `short` entry stays in the list, in ms. Default 5 minutes. */
  shortKeepMs?: number
}

/**
 * Home route configuration
 */
/**
 * The home page: a route name `/` redirects to, or a page of its own. Give that
 * page a `path` so it keeps an address when the home changes (#5365).
 */
export type HomeRoute =
  | string
  | {
      name?: string
      component?: Component
      path?: string
      /** The page route's meta (#5443): its title, its breadcrumb, its domain… */
      meta?: RouteMeta
      /** The page route's props */
      props?: RouteRecordRaw['props']
    }

/**
 * Kernel options
 */
export interface KernelOptions {
  /**
   * Root component the Kernel should mount. Required UNLESS
   * `existingApp` is provided (host shell already created and owns
   * the Vue app). Validated at runtime in `_createVueApp`.
   */
  root?: Component
  modules?: Record<string, unknown>
  modulesOptions?: Record<string, unknown>
  moduleDefs?: unknown[]
  sectionOrder?: string[]
  managers?: Record<string, unknown>
  managerRegistry?: Record<string, new (options: unknown) => EntityManager>
  storageResolver?: (config: unknown, entityName: string) => unknown
  managerResolver?: (config: unknown, entityName: string, context: unknown) => EntityManager
  authAdapter?: AuthAdapter | null
  entityAuthAdapter?:
    | EntityAuthAdapter
    | string
    | Record<string, unknown>
    | (() => Record<string, unknown> | null)
    | null
  authTypes?: Record<string, unknown>
  pages?: Pages
  homeRoute?: HomeRoute
  coreRoutes?: RouteRecordRaw[]
  basePath?: string
  hashMode?: boolean
  app?: AppConfig
  features?: Features
  primevue?: PrimeVueConfig
  layouts?: LayoutComponents
  security?: SecurityConfig
  warmup?: boolean
  /** Default entity cache TTL in milliseconds (0=disabled, -1=infinite, >0=TTL). Default: -1 (infinite). */
  defaultEntityCacheTtlMs?: number
  eventRouter?: RoutesConfig
  sse?: SSEConfig
  /**
   * Where screens remember their route state by default (#2146): a slug the
   * framework knows (`'url'`, `'local_storage'`, `'cookie'`, `'memory'`,
   * `'none'`), or a persister instance.
   *
   * The app-wide floor. An entity overrides it for every screen showing that
   * entity; a single list overrides it for itself. Unset means `'url'`, which
   * is the only medium where what you are looking at is also what you can
   * send someone.
   *
   * An unknown slug throws at list construction rather than falling back —
   * a persistence choice that quietly does something else is the failure
   * ADR 0011 forbids.
   */
  routeState?: string | RouteStatePersister
  debugBar?: DebugBarConfig
  notifications?: NotificationsConfig
  /** TaskRunner UI (#4171). `tray`: show TaskTray in the sidebar; default only when notifications are off. */
  tasks?: { tray?: boolean }
  /** App-wide display defaults (#2772). */
  display?: {
    /** What a missing value shows, in detail pages and formatters. Default `'-'`. */
    emptyPlaceholder?: string
  }
  toast?: Record<string, unknown>
  debug?: boolean
  onAuthExpired?: (payload: unknown) => void
  i18n?: I18nOptions
  /**
   * Default API HTTP client (axios-compatible `HttpClient`, or a factory),
   * provided to composables/widgets as `qdadmApiClient`. Relative-endpoint
   * lookups (`useOptionsLookup` endpoint mode, `ScopeEditor` fallback) route
   * through it so the app's base URL + auth headers apply without per-call
   * wiring. Typically the same client your ApiStorages use.
   */
  apiClient?: ApiClientSource
  /**
   * Naming policy for the URL param carrying the parent id in child route
   * families (#1201). `auto` (default): list-only families keep the bare
   * `idField` param; families with show/edit routes namespace the parent
   * (`jobs/:jobId/tasks/:id`) so the principal (child) id stays `:id`.
   * `always`: namespaced everywhere. `bare`: legacy `idField` param, with
   * an explicit registration error on collision.
   */
  parentParamMode?: 'auto' | 'always' | 'bare'
  /**
   * Global mapping service for parent URL param names (#1201). Consulted
   * before `parentParamMode`; a per-call `parentParam` still wins. Return
   * undefined to fall through to the mode-based default.
   */
  routeParamResolver?: (ctx: {
    parentEntity: string
    parentRouteName: string
    childEntity: string | null
    parentIdField: string
  }) => string | undefined
  /**
   * Existing Vue app to install qdadm onto. When provided, the Kernel
   * skips its own `createApp(WrappedRoot)` and reuses the supplied
   * instance — useful when a host shell (e.g. a CMS) already owns the
   * Vue app and wants qdadm as a guest. The host is responsible for
   * rendering qdadm's DOM extras (debug bar, toast root); see
   * `<QdadmRoot />` for a drop-in helper.
   *
   * Pinia / PrimeVue / vue-router are still installed by the Kernel
   * unless the host has already done so — re-install is idempotent for
   * the standard plugins.
   */
  existingApp?: import('vue').App
  /**
   * Existing vue-router to register Kernel routes onto. When provided,
   * the Kernel skips `createRouter()` and adds its computed routes via
   * `existingRouter.addRoute(...)` instead. Combine with `routePrefix`
   * to mount qdadm under a sub-path of the host (e.g. `/admin`).
   */
  existingRouter?: import('vue-router').Router
  /**
   * Existing SignalBus to use instead of creating one. Critical when
   * the host already runs a SignalBus that other frameworks (e.g.
   * qdcms) emit on / listen to — sharing the bus is what makes
   * cross-framework reactivity work.
   */
  existingSignals?: SignalBus
  /**
   * Prefix prepended to every route the Kernel registers. Use with
   * `existingRouter` to mount the whole admin tree under a sub-path
   * (e.g. `routePrefix: '/admin'` makes the layout-children land at
   * `/admin/home`, `/admin/users`, etc., and the catch-all becomes
   * `/admin/:pathMatch(.*)*`). Default: '' (no prefix — root mount).
   */
  routePrefix?: string
}

/**
 * Internal layout components type
 */
export interface InternalLayoutComponents {
  list: Component | null
  form: Component | null
  show: Component | null
  dashboard: Component | null
  base: Component | null
}

/**
 * Axios-like client interface
 */
export interface AxiosLikeClient {
  interceptors: {
    request: {
      use(
        onFulfilled: (config: AxiosRequestConfig) => AxiosRequestConfig,
        onRejected: (error: unknown) => Promise<unknown>
      ): void
    }
    response: {
      use(
        onFulfilled: (response: unknown) => unknown,
        onRejected: (error: unknown) => Promise<unknown>
      ): void
    }
  }
}

export interface AxiosRequestConfig {
  headers?: Record<string, string>
  url?: string
  [key: string]: unknown
}

export interface AxiosError {
  response?: { status: number }
  config?: { url?: string }
  message: string
}
