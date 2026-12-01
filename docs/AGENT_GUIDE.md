# AGENT_GUIDE - qdadm Quick Index

> Navigation index for AI agents. Read code directly for details.
> The rules: [RULES.md](./RULES.md). Philosophy: [QDADM_CREDO.md](./QDADM_CREDO.md)

## Dev Commands

```bash
npm install          # Install all (from root)
npm run dev          # Start demo http://localhost:5174
npm test             # Run tests (from packages/qdadm)
```

## Where to Find Things

### Core Concepts

| Concept | Location | Search Pattern |
|---------|----------|----------------|
| App bootstrap | `qdadm/src/kernel/Kernel.ts` | `class Kernel` |
| Module base class | `qdadm/src/kernel/Module.ts` | `class Module` |
| Module context | `qdadm/src/kernel/KernelContext.ts` | `class KernelContext` |
| Entity CRUD | `qdadm/src/entity/EntityManager.ts` | `class EntityManager` |
| Manager registry | `qdadm/src/orchestrator/Orchestrator.ts` | `class Orchestrator` |
| Storage backends | `qdadm/src/entity/storage/` | `ApiStorage`, `MockApiStorage`, `SdkStorage` |
| Permissions | `qdadm/src/entity/auth/` | `SecurityChecker`, `PermissionRegistry` |

### Extensibility

| Mechanism | Location | Search Pattern |
|-----------|----------|----------------|
| Signals (events) | `qdadm/src/kernel/SignalBus.ts` | `signals.emit`, `signals.on` |
| Hooks (alter/invoke) | `qdadm/src/hooks/HookRegistry.ts` | `hooks.register`, `hooks.alter` |
| Zones (UI blocks) | `qdadm/src/zones/ZoneRegistry.ts` | `ctx.zone()`, `ctx.block()` |
| Decorators | `qdadm/src/core/decorator.ts` | `createDecoratedManager` |

### UI Components

| Component | Location | Use Case |
|-----------|----------|----------|
| ListPage | `qdadm/src/components/lists/ListPage.vue` | CRUD list pages |
| QdListTree | `qdadm/src/components/lists/QdListTree.vue` | A list's rows as a tree, drawn by ListPage (`useListPage({ tree })`) |
| PageLayout | `qdadm/src/components/layout/PageLayout.vue` | Page wrapper |
| FormField | `qdadm/src/components/edit/FormField.vue` | Field row (label + error + dirty) |
| FormInput | `qdadm/src/components/edit/FormInput.vue` | Façade: `field.type` → PrimeVue input |
| Zone | `qdadm/src/components/layout/Zone.vue` | Extensible slots |
| AppLayout | `qdadm/src/components/layout/AppLayout.vue` | Main layout |

### Field Widgets (rich inputs for the `#fields` slot)

> Drop any of these inside a `FormField` instead of `FormInput`. See [forms.md](./forms.md).

| Widget | Location | Edits |
|--------|----------|-------|
| LookupField | `qdadm/src/components/edit/LookupField.vue` | Entity reference (inline / modal picker, single / multi) |
| KeyValueEditor | `qdadm/src/components/editors/KeyValueEditor.vue` | `{key, value}` pairs (number / text) |
| LanguageEditor | `qdadm/src/components/editors/LanguageEditor.vue` | `{code, fluency, primary}` rows |
| ScopeEditor | `qdadm/src/components/editors/ScopeEditor.vue` | `resource:action` scope strings |
| PermissionEditor | `qdadm/src/components/editors/PermissionEditor.vue` | `namespace:action` permission |
| JsonViewer / JsonEditorFoldable | `qdadm/src/components/editors/` | Read-only / foldable JSON (main bundle) |
| VanillaJsonEditor | `qdadm/src/components/editors/VanillaJsonEditor.vue` | Tree/text/table JSON + `:schema` validation (`/editors` subpath) |
| QdCard / QdCardView / registerCard | `qdadm/src/cards/` | Ready-made dashboard cards: the envelope, card types with a sheet and a schema (`builtin/`), the gallery, the `qdadm-cards` tooling; the bestiary is `docs/cards.md` |
| useRun / QdRunBar | `qdadm/src/run/`, `components/run/` | A run: items walked one after the other from their edit or show page, kept in the tab under `?run=`; started by a filtered list, a card's `action.run` or `useRun().start()` ([crud.md](crud.md#a-run-one-item-after-the-other)) |
| useFavorites / useRecent / QdFavoriteStar | `qdadm/src/favorites/` | Favourites (the star beside a page title, "Save this search") and the records opened lately, kept in the `favorites` and `recents` entities the app declares; the `favorites` and `recent` cards ([dashboard.md](dashboard.md#favourites-and-recents)) |
| QdDomainBoard / registerBoardBlock | `qdadm/src/board/` | A domain's board: typed blocks (kpi, breakdown, top, timeline) on a grid of 12, each reading its own data with its own states ([dashboard.md](dashboard.md#a-domains-board)) |
| ctx.domain / QdDomainBar / QdBadge | `qdadm/src/domain/` | A domain's bar on top of each of its pages: its navigation and its indicators, a row of mini cards under it, pills with badges once compact (on scroll or by choice); `sources`, reads its indicators share, refreshed by the entities they derive from ([dashboard.md](dashboard.md#a-domains-bar), [shared sources](dashboard.md#shared-sources)) |
| features.edgeBar / useEdgeBar / QdEdgePanel | `qdadm/src/edge/`, `components/layout/QdEdgeBar.vue` | A thin bar on an edge of the layout, its tabs hooked onto it (badged), a panel over the content; the app's `panels(context)` gives global and contextual panels for the page's context ([edge-bar.md](edge-bar.md)) |
| reconcileLayout / QdLayoutOrder / QdLayoutCatalogue | `qdadm/src/composables/useCardsArrangement.ts`, `components/layout/` | The layouts' shared core (catalogue, order, shown, instances with params, profiles) and blocks, under CardsDashboard and a domain bar's layout from the app ([layouts.md](layouts.md)) |
| StructuredField | `qdadm/src/components/editors/structured/StructuredField.vue` | Structured ↔ raw JSON / YAML dual; the faces come with `/editors/json` and `/editors/yaml`; with a `schema` and no slot, QdSchemaForm is its face |
| QdSchemaForm | `qdadm/src/components/editors/structured/QdSchemaForm.vue` (model: `schemaForm.ts`) | A value's form from its JSON Schema: typed fields, groups, masked secrets (`secretMask`, reveal), changes and problems marked (docs/forms.md) |
| JsonStructuredField | `qdadm/src/components/editors/JsonStructuredField.vue` | `StructuredField` with the JSON face (`/editors/json` subpath) |

### Composables (Vue)

| Composable | Location | Use Case |
|------------|----------|----------|
| useListPage | `qdadm/src/composables/useListPage.ts` | Build list pages |
| useListPage.tree | `qdadm/src/composables/useListPage.tree.ts` | The tree of a list's rows (`tree`), its open nodes |
| useEntityItemFormPage | `qdadm/src/composables/useEntityItemFormPage.ts` | Entity create/edit form |
| useEntityItemShowPage | `qdadm/src/composables/useEntityItemShowPage.ts` | Read-only detail page |
| useBareForm | `qdadm/src/composables/useBareForm.ts` | Non-entity form (dirty + guard + title) |
| useOptionsLookup | `qdadm/src/composables/useOptionsLookup.ts` | Backs `LookupField` |
| useNotifications | `qdadm/src/notifications/NotificationStore.ts` | Notification history (toasts recorded with keep levels), badge activity (`track(promise)`), module status indicators (`registerStatus`) — see [notifications.md](notifications.md) |
| useRichDialog | `qdadm/src/components/dialogs/rich/useRichDialog.ts` | A rich modal (stacked blocks, buttons, controls, read to the end), answered as a Promise — see [rich-dialog.md](rich-dialog.md) |
| useOrchestrator | `qdadm/src/orchestrator/useOrchestrator.ts` | Access managers |

## Module Pattern (Current)

Modules extend `Module` class and use `ctx` (KernelContext) for registration:

```js
import { Module, EntityManager, MockApiStorage } from '@quazardous/qdadm'

export class BooksModule extends Module {
  static name = 'books'

  async connect(ctx) {
    // Entity
    ctx.entity('books', new EntityManager({
      name: 'books',
      labelField: 'title',
      fields: { title: { type: 'text', label: 'Title' } },
      storage: new MockApiStorage({ entityName: 'books' })
    }))

    // CRUD routes + nav (single form pattern)
    ctx.crud('books', {
      list: () => import('./pages/BookList.vue'),
      form: () => import('./pages/BookForm.vue')  // create & edit
    }, {
      nav: { section: 'Library', icon: 'pi pi-book' }
    })

    // Zones
    ctx.zone('books-header')
    ctx.block('books-header', { id: 'header', component: MyHeader })
  }
}
```

## Entity Relations

Three ways to link entities:

| Type | Declared On | Purpose | Strength |
|------|-------------|---------|----------|
| `reference` | Field config | UI dropdown populated by another entity | Weak |
| `parent` | Entity config | Hierarchical routing `/books/:id/loans` | Strong |
| `children` | Entity config | Inverse of parent (optional) | Strong |

### reference (weak link)

Populates a select/dropdown from another entity. Can enable auto-filtering but no routing.

```js
// In fields config
role: {
  type: 'select',
  label: 'Role',
  reference: { entity: 'roles' }  // Dropdown options from roles entity
}

// In list page - filter by reference field
list.addFilter('genre_id', {
  label: 'Genre',
  optionsEntity: 'genres'  // Auto-populated from genres entity
})
```

### parent (strong link)

Creates hierarchical navigation. Entity "lives under" parent.

```js
// loans belongs to books
ctx.entity('loans', new EntityManager({
  parents: {
    book: { entity: 'books', foreignKey: 'book_id' }
  }
}))
// Result: /books/:bookId/loans route, auto-filtered by book_id
```

When the child API uses a **nested endpoint** (e.g. `/api/books/:id/loans` instead of `/api/loans?book_id=xxx`), override `resolveStorage()` in the child manager to build the URL from `parentChain`. See [extension.md — Multi-Storage](./extension.md#multi-storage--multi-endpoint) for return value options and examples.

### children (inverse of parent)

Declared on parent to enable child routes. Optional if parent already declares.

```js
// books has loans
ctx.entity('books', new EntityManager({
  children: {
    loans: { entity: 'loans', endpoint: 'loans' }
  }
}))
```

### Debug Bar

EntitiesPanel shows all relations:
- `↑` = parent (arrow up)
- `↓` = children (arrow down)
- `🔗` = reference (link icon, blue)

## Demo App Examples

| Feature | Example File | Shows |
|---------|--------------|-------|
| Module class | `demo/src/modules/books/BooksModule.js` | Full module pattern |
| List page | `demo/src/modules/books/pages/BookList.vue` | useListPage |
| Tree list | `demo/src/modules/ops/pages/ConfKeysPage.vue` | useListPage({ tree }) |
| Form (create/edit) | `demo/src/modules/books/pages/BookForm.vue` | useEntityItemFormPage, single form |
| Custom page | `demo/src/modules/books/pages/BookStats.vue` | Non-CRUD route |
| Auth adapter | `demo/src/adapters/authAdapter.js` | Login/logout |
| Entity auth | `demo/src/main.js` (`security.rolesProvider`) | Who may do what, as grants |
| User impersonation | `demo/src/components/UserImpersonator.vue` | Signal-driven |
| Module template | `demo/src/modules/_template/` | Copy to create new |

## CRUD Page Patterns

See [crud.md](./crud.md) for complete documentation: list, form, show, children, field definition, severity maps, and recipes.

**Key gotcha:** `FormPage` does NOT auto-render fields. The `#fields` slot is **required** — iterate `form.fields.value` with `FormField` + `FormInput`.

## Context Methods (KernelContext)

| Method | Purpose |
|--------|---------|
| `ctx.entity(name, manager)` | Register entity manager |
| `ctx.crud(path, components, options)` | Register CRUD routes + nav |
| `ctx.routes(path, routes, options)` | Register custom routes |
| `ctx.navItem(config)` | Add navigation item (`route`, or `href` for a link out) |
| `ctx.zone(name)` | Define zone |
| `ctx.block(zone, config)` | Add block to zone |
| `ctx.signals` | Access SignalBus |
| `ctx.hooks` | Access HookRegistry |
| `ctx.security` | Access SecurityChecker |

## Security System

### Core Components

| Component | Location | Purpose |
|-----------|----------|---------|
| SecurityChecker | `qdadm/src/entity/auth/SecurityChecker.ts` | Central permission checking |
| PermissionRegistry | `qdadm/src/security/PermissionRegistry.ts` | Register permission keys |
| RolesProvider | `qdadm/src/security/RolesProvider.ts` | Map roles → permissions |
| RolesManager | `qdadm/src/security/RolesManager.ts` | The `roles` system entity (CRUD over roles) |
| RoleHierarchy | `qdadm/src/entity/auth/RoleHierarchy.ts` | Role expansion: which roles a role reaches |
| PermissionMatcher | `qdadm/src/security/PermissionMatcher.ts` | Wildcard matching |

### Permission Flow

```
User roles → RoleHierarchy (expand) → RolesProvider (get perms) → PermissionMatcher (check)
```

### Key Patterns

```js
// Check permission
ctx.security.isGranted('entity:books:delete')
ctx.security.isGranted('entity:books:*')  // wildcard

// "Only admins delete": a grant, not code (roles provider)
//   ROLE_ADMIN: ['entity:*:*'], ROLE_USER: ['entity:books:list', 'entity:books:read']
// "A user edits their own": isOwn + entity-own:<name>:<action>
new EntityManager({ name: 'loans', isOwn: (r, user) => r.user_id === user.id })
//   ROLE_USER: ['entity-own:loans:update']

// Storage-level auth (MockApiStorage)
new MockApiStorage({
  entityName: 'books',
  authCheck: () => authAdapter.isAuthenticated()  // throws 401 if false
})
```

### Auth Signals

| Signal | When |
|--------|------|
| `auth:login` | User logs in |
| `auth:logout` | User logs out |
| `auth:expired` | 401/403 from API |
| `auth:impersonate` | Start impersonation |
| `auth:impersonate:stop` | End impersonation |

### Debug Bar

AuthCollector shows: user, token, permissions, role hierarchy, impersonation events.

## Common Tasks

| Task | How |
|------|-----|
| Add new entity | Create module class extending `Module`, use `ctx.entity()` |
| Add CRUD routes | Use `ctx.crud(path, { list, form }, { nav })` |
| Add custom route | Use `ctx.routes(path, routes)` + `ctx.navItem()` |
| Add filter | `list.addFilter('status', { ... })` in list page |
| Add action | `list.addAction({ ... })` or `list.addEditAction()` |
| Check permissions | `ctx.security.isGranted('permission:key')` |
| Emit signal | `ctx.signals.emit('event:name', payload)` |
| Listen to signal | `ctx.signals.on('event:name', handler)` |

## Tests Location

| Domain | Test Files |
|--------|------------|
| EntityManager | `qdadm/tests/entity/EntityManager.test.ts` |
| Storage adapters | `qdadm/tests/entity/storage/*.test.ts` |
| Composables | `qdadm/tests/composables/*.test.ts` |
| Hooks | `qdadm/tests/hooks/HookRegistry.test.ts` |
| Zones | `qdadm/tests/zones/*.test.ts` |
| Kernel | `qdadm/tests/kernel/*.test.ts` |
| Debug | `qdadm/tests/debug/*.test.ts` |
| Security | `qdadm/tests/security/*.test.ts` |

## Documentation

| Topic | File |
|-------|------|
| Philosophy | `docs/QDADM_CREDO.md` |
| Decision records (the why) | `docs/adr/` |
| Page compositions (start here) | `docs/page-compositions.md` |
| CRUD Pages | `docs/crud.md` |
| Navigation (breadcrumb, navlinks, View↔Edit toggle) | `docs/navigation.md` |
| Forms & field widgets | `docs/forms.md` |
| Rules in a YAML file, built by clicking | `docs/rule-builder.md` |
| A YAML document built from its JSON Schema (x-… annotations, app handlers) | `docs/schema-builder.md` |
| Architecture (PAC) | `docs/architecture.md` |
| Extension overview | `docs/extension.md` |
| A storage's list contract (params, `{ items, total }`, the local cache) | `docs/storage.md` |
| Hooks deep dive | `docs/hooks.md` |
| Signals deep dive | `docs/signals.md` |
| Zones deep dive | `docs/zones.md` |
| Security | `docs/security.md` |
| Google sign-in (OAuth + PKCE) | `docs/auth-google.md` |
| i18n | `docs/i18n.md` |
| Live entities (backend-pushed changes) | `docs/live-entities.md` |
| Manager codegen | `docs/gen.md` |
| Deferred values | `docs/deferred.md` |
