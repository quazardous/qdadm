# Changelog

## 2.96.1

### Patch Changes

- c91e266: StructuredField and the YAML editors on vanilla-yamleditor 0.16 (#5763): a key half typed is no longer shouted. The raw face's red banner ("Invalid YAML: fix it before switching views") shows only when a switch to the structured face is refused, and goes once the text parses; the guard itself is unchanged, and the toggle no longer shows the structured face chosen after a refused switch (its next click did nothing). The editor's own checks of a schema (`propertyNames`, read from 0.16, among them) speak the app's language through the catalogue (`core.yamlEditor.schema.*`).

## 2.96.0

### Minor Changes

- 76da000: Lists draw a long page's rows in lots (#5757): a page of more than 30 rows draws its first 20 at once, and the rest follow on their own, a lot per frame, until all are drawn (no scroll or wait), so the first screen shows at once and the page answers between lots (100 rows took about 2 s to mount in one task). Only the drawing is cut: the selection, the header checkbox and `list.items` see the whole page; the table carries `data-rows-pending` while lots remain. `progressiveRows` sets the lot size (`false`: all at once), on the list, for the app (`features.lists.progressiveRows`), or through the `list:alter` / `<entity>:list:alter` hooks, which see it in their snapshot. `useProgressiveRows` draws any list of your own the same way.

## 2.95.2

### Patch Changes

- d4b6f58: ListPage: the filter bar repaints a filter for its own changes only (#5753). A filter keeps its object (options included) while it does not change, the plain select filter is a component of its own (QdFilterSelect: its choice templates no longer make every select repaint at each render of the page), and a filter's class, width and empty options are the same from one render to the next. A filter's options arriving, or another filter's value, leave the other selects alone.
- d1993e3: ListPage: the page's own columns (#columns) and the row actions column are each drawn once again (#5753, a regression in 2.95.1: the actions column came twice, in the header and in every row, when an ancestor of the list had a key). The page's columns are laid in the table's slot as they are, where PrimeVue finds them, and the table still repaints for its own inputs only.

## 2.95.1

### Patch Changes

- 76982be: ListPage: the table and its rows repaint for their own inputs only (#5753). A filter's options arriving, the filter values or the URL sync repaint the filter bar, not every row of the table. The page's slots are drawn inside the table without making its slots dynamic, the band slots are always given (their content conditional), the table's class is computed once, and the filtered rows keep the same array while they are the same rows.
- c17660f: Row actions are native buttons drawn with the Button's classes (text, rounded, icon only, their severity), their tooltip kept (#5753): a list of 100 rows with 7 actions each no longer mounts 1,400 components for them, and a row mounts about four times faster. A Button restyled through `pt` or unstyled mode does not reach them.

## 2.95.0

### Minor Changes

- 728cfb1: CardsDashboard `catalogue` prop (#5740), default `true`: `false` leaves "Add a card" and its catalogue out of edit mode, for an app that offers its cards through the hidden tray (`BlockCard.hidden`); cards already added stay, and can still be removed.
- 4b9977a: Cards hidden by default (#5738): `BlockCard.hidden` puts a card in the hidden tray, at its declared place, until the person shows it; once their saved arrangement knows the card, it decides (`required` and `fixed` ignore it). `DomainIndicator.hidden` does the same for a domain bar's indicator, also when there is no layout; its count still feeds the nav badges.

### Patch Changes

- 792a04a: CardsDashboard edit mode (#5739): a card's tools (size, section, pin, hide, remove) are one group that goes to the next line as a whole, from its start, when it does not fit beside the title; the remove button is never left alone on a line.

## 2.94.0

### Minor Changes

- 6d0db6f: vanilla-yamleditor ^0.15.0 (peer): the tree's remove button (×) is visible at rest, next to its entry, no longer hidden and pushed to the far right. `VanillaYamlEditor` and `YamlConfigEditor` take `removeButton: 'after' | 'before'` (after the value, the default, or before the key). A required entry's key tells why it has no ×, from the catalogue (`core.yamlEditor.requiredEntry`, in English and French) (#5726)

## 2.93.0

### Minor Changes

- c42c2ba: vanilla-yamleditor ^0.14.0 (peer): on a syntax error the tree and the form keep their place, showing the last valid state read only under a banner with a **Go to the error** button, instead of sending the user back to the text. The banner's texts come from the catalogue (`core.yamlEditor.unparsable`, `syntaxErrorAt`, `goToError`, in English and French). Also from 0.14.0: an empty value in the tree can be seen and filled, and an added item gets the focus (#5709)

## 2.92.0

### Minor Changes

- ff7baea: Dynamic suggestions and text completion from vanilla-yamleditor 0.13.0 (#5682). `QdSchemaForm` and `StructuredField` take `suggest(source, { path, prefix, document })`: a text field with `x-suggest: "<source>"` asks it on focus and after a 200 ms pause, the answer offered after `x-suggestions` (else `examples`), each value once, merged as vanilla-yamleditor does; only the last answer counts, a failure keeps the schema's list. The YAML face, `VanillaYamlEditor` and `YamlConfigEditor` pass `suggest` to the editor for every view, and the latter two take `completion` (the text view completes keys and values from the schema, on by default with a schema). `mergeSuggestions` and the `FieldSuggest*` types are exported; `editors/yaml` re-exports `YamlSuggestFn`, `YamlSuggestion`, `YamlSuggestContext`. The `@quazardous/vanilla-yamleditor` peer is now `^0.13.0`.

## 2.91.0

### Minor Changes

- 7d03af4: Decorations by path (#5671): `StructuredField`, `QdSchemaForm` and `VanillaYamlEditor` take `decorations` (`[{ path, icon, text, severity, tooltip, onClick }]`), the app's icons on fields: after the label in the form, and in the YAML face in every view of vanilla-yamleditor (tree, form, the text's gutter). Coloured by `--qd-deco-<severity>`, else qdadm's tones; they never touch the value. The `@quazardous/vanilla-yamleditor` peer is now `^0.12.0`. Types `FieldDecoration`, `FieldDecorationSeverity`, `YamlDecoration`.
- d4a03c2: The tree ListPage is faster on a few hundred rows (#5670): the search narrows the tree once the typing rests (the search's `debounce`), not at each key; the rows are cut on their path once per load, and each filter only prunes them; a narrowing or `expandWhen` opens the branches a level at a time while the rows shown stay under `tree.openLimit` (100 by default, `0` no limit), the user opening the rest. `draftListTree` and `withinOpenLimit` are exported. The demo's « Config keys » shows ~650 keys with `localStorage['qdadm-demo.confKeys.many'] = '1'`.
- e427d8f: The tree ListPage draws its own light table in place of PrimeVue's TreeTable (#5672): no component per cell, plain text cells as text, the row actions as plain buttons (their tooltip a `title`); « Expand all » on ~850 rows goes from seconds to about 0.6 s. The toggle is a button (`core.list.expand` / `collapse`), rows carry `aria-level`, sortable headers cycle ascending, descending, unsorted. A node cut on its path shows its segment only (no longer its whole value beside it). `tableProps` no longer apply to a tree (a dev warning says so).
- 1043d8d: `YamlConfigEditor` takes `decorations` (#5673), relayed to its editor: the app's icons on keys in every view; neither the text nor the unsaved state moves.

## 2.90.1

### Patch Changes

- 2c3f799: Docs and demo for `@quazardous/vanilla-yamleditor` 0.11.3 (covered by `^0.11.0`): in StructuredField's YAML face, the text's 👁 writes a secret's value in place, editable; hidden again unchanged, the mask comes back; Undo undoes what was typed and the app hears it (#5667).

## 2.90.0

### Minor Changes

- 7504ec2: `@quazardous/vanilla-yamleditor` peer is now `^0.11.0` (upgrade it with qdadm). Its new labels go through the catalogue: `core.yamlEditor.secretSet`, `secretReplace`, `secretCancel`, `secretNew`, `secretWillReplace` (a set secret's line in the tree and the form, Replace, Cancel) and `secretText` (the text view's marker and a typed secret's tooltip, an app may state its own rule there), in English and French (#5662).
- 7e50795: The YAML face of StructuredField runs on `@quazardous/vanilla-yamleditor` 0.11. With a schema, the text gets the real value, and the editor hides the secrets itself: a lock and the mask, a value typed over one underlined, and the gutter's 👁 shows the value in a bubble, never in the text (`@reveal` with its path). `registerStructuredFace(format, component, { masksSecrets: true })` declares a face that hides secrets itself; `structuredFaceOptions(format)` reads it back (#5661).

## 2.89.0

### Minor Changes

- 97dff32: A set secret shows as a value, not a placeholder (#5657), in QdSchemaForm and the schema builder: a lock, its mask in monospace and « set », the eye beside it (the revealed value takes the mask's place), its help under it. « Replace » opens a masked, empty input (« New value (unchanged if empty) ») with « Cancel » to put the value back; a typed value reads « Will replace the current secret ». An empty secret stays the input, its help as placeholder.

## 2.88.0

### Minor Changes

- 5143e17: StructuredField's YAML face with a schema (#5656): it gets the schema and the secret options (`secretMask`, `canReveal`, `revealSecret`, `revealSecrets`, `revealTimeout`) and offers the editor's text and tree by default (`rawOptions.modes` chooses the views). In the tree, a secret's eye reveals its value in its field, never into the value; `@reveal` gives its path, as from the structured face. The text keeps the masks, since the text is the value.

## 2.87.0

### Minor Changes

- 1c93e34: Secrets in YamlConfigEditor, on vanilla-yamleditor 0.9 (#5649). The optional peer `@quazardous/vanilla-yamleditor` is now `^0.9.0`: an app on 0.8 upgrades it along with qdadm. The schema's secrets (`format: password`, `writeOnly`) and `secretPaths` are masked in the review, conflict and history diffs (`maskSecrets`: `••••••`, `•••••• (changed)`); only the display is masked, so what is saved or restored stays the real text. `secretMask`, `canReveal`, `revealSecret` and `revealTimeout` go to VanillaYamlEditor and to the builder, and `@reveal` gives the path, never the value. The builder draws a secret property as a masked, empty field with the same input as QdSchemaForm (QdSecretInput), revealed on the app's terms. The editor's secret labels are in the catalogue (`core.yamlEditor.secret*`).

## 2.86.0

### Minor Changes

- d9f7365: A form drawn from a JSON Schema, QdSchemaForm, and StructuredField's face from it (#5645): given a `schema` and no default slot, StructuredField draws one field per property (switch, number, choice, typed text, text area, chips), nested objects as groups that fold, and secrets (`format: password`, `writeOnly`) as masked inputs that stay empty, blank meaning unchanged. In the raw face a secret is its mask only, and a mask left as it is keeps the secret. `secretMask` follows vanilla-yamleditor's contract ('full', 'api' for `sk_live_••••••••`, 'none', a function, or masks by path). With `canReveal` and `revealSecret`, an eye shows one secret, or `revealAll` all of them, in their field for 30 s, never in the value; `@reveal` gives the paths only. `original` marks the changed fields and `@changed` gives their paths; `problems` show under their field and in the raw face; `#field-<path>` and `#field-extra-<path>` slots replace a field or add under it.
- b44436d: The schema keywords harmonised with vanilla-yamleditor 0.9 (#5646): `x-suggestions` are the values offered while typing (a datalist, the input staying free) and `x-placeholder`, else `examples[0]`, the placeholder, in QdSchemaForm's text fields, the rule builder's parameters and the schema builder's key tables. `examples` still stand in as suggestions when a schema has no `x-suggestions`. A secret's help in QdSchemaForm is `x-placeholder`, else `description`.

## 2.85.0

### Minor Changes

- 06424fe: A list as a tree (#5639): `useListPage({ tree })` draws its rows as a tree that folds and unfolds, in a PrimeVue TreeTable, with the list's columns, filters and row actions. Rows are cut on their path (`path`, `separator`) or nested already (`children`); a segment no row stands for is a path node. Every row is read, with no paginator; a filter or a search keeps the matches and their ancestors and opens the branches down to them, the search running on the client, on the path too. « Expand all » / « Collapse all », `expandWhen`, the open nodes remembered in the session, and a badge counting the rows under a collapsed node. Groups (`groupWhen`, `groupField`): a node drawn as one row that does not unfold, its members on `node.members`, handed to the cells and to the row actions (`onClick(row, node)`), counted by the badge, `expandWhen`, the filters and the search. `buildListTree` builds the nodes outside a list.

## 2.84.0

### Minor Changes

- 2ad0ef2: feat(editors): a schema builder, QdSchemaBuilder and `YamlConfigEditor`'s `builder` prop with its « Builder » view: a YAML document built by clicking, its structure read from its JSON Schema, with no business key in qdadm. Each root list of objects is a section and each item a card (`x-title`, `x-enabled`), with add, duplicate, drag or keyboard reorder and remove. Fields are drawn by their schema: text with `examples` as suggestions, enum, number, boolean, threshold, lists, nested objects, key tables (`propertyNames.enum`) and an all / any tree (`x-widget: conditions`, which takes a bare condition). The app's handlers draw `x-widget: <name>`. Every click is a patch, so comments stay. The rule builder's tree accepts a bare condition (`bare`), and `duplicateItem` takes the title key (#5587).

## 2.83.0

### Minor Changes

- 4a1bd03: feat(editors): a rule builder text parameter may carry `suggestions` (strings or `{ value, label }`), offered while typing as a native datalist, the text staying free; `vocabularyFromSchema` reads them from a string's `examples`, labelled by `x-enumLabels` (#5585)

## 2.82.0

### Minor Changes

- 9f41811: A filter choice's icon (#5578): `icon: 'pi pi-users'` on a choice is drawn before its label, in the open list and in the field, by the plain select, QdMultiFilter (its chosen ones too) and QdSearchFilter; choices read from `optionsEndpoint`, `searchEndpoint` and `searchOptions` keep it. `labelFor(value)` may give `{ label, icon }` for a value that is no choice.
- 32843e7: feat(editors): a rule builder for rules kept in YAML (QdRuleBuilder, `YamlConfigEditor`'s `rules` prop and its « Rules » view): rules, all / any groups nested up to `maxDepth`, conditions and actions from a vocabulary (text, number, boolean, enum, threshold, keyed threshold) or from the rules' JSON Schema (`vocabularyFromSchema`); every click is a patch of the text, so comments and layout stay; rules reordered by drag or keyboard, their comments moving with them; `update:text` (debounced by `textDelay`) and the exposed `text` / `document`, for a live trial (#5581)

## 2.81.0

### Minor Changes

- 5785786: List filters searched on the server (#5576): `searchOptions(query, { limit, signal })` or `searchEndpoint` (`GET <endpoint>?q=…&limit=…`), called after `searchDelay` (250 ms) from `searchMinChars`, for at most `searchLimit`, a newer search aborting the older; drawn by the new `QdSearchFilter` (one value: a Select with the search in the open list, the field not typed into, the fixed options as quick choices on top, the results by group) or by `QdMultiFilter` (several). A value from the address that is no choice is marked `unlisted: true` and labelled by the filter's `labelFor(value)` (sync or a promise, cached), never a quick choice. `useRemoteChoices` and `asChoices` exported.

## 2.80.0

### Minor Changes

- f7d4a28: Card layouts, a base shared by the dashboards and the domain bars (#5526): the layout core is generic (`reconcileLayout`, `shownItems`, `moveItem`, `setShown`, `setParams`, profiles `DASHBOARD_PROFILE` / `BAR_PROFILE`), with building blocks an app assembles into its own editor: `QdLayoutOrder` (order, hide, remove, parameters, max), `QdLayoutCatalogue` (add with parameters, show), `CardParamsForm` (now with `initial`), `useLayoutReorder` (pointer and keyboard). CardsDashboard's edit mode runs on them. A domain bar takes its layout from the app, `features.domainBar.layout(domain)` (sync, promise or null) or a `layout` prop (a preview): its indicators may be `repeatable` with `params` given to their functions, `label` names them in an editor, at most `maxCards` shown; `reloadDomainBar(name)` after a save. Docs: layouts.md.

### Patch Changes

- 9cd1626: A deep link opened without a session comes back after the login (#5524): the route guard sends to `login?redirect=<the page>` and an expired session to `login?expired=1&redirect=<the page that was open>`; `LoginPage` honours `?redirect=` (form and `beginLogin`) ahead of its `redirectTo` prop, and `OAuthCallbackPage` follows it. Only a local path is followed: `safeRedirect(value, fallback)`, exported, refuses `//host`, schemes, backslashes and control characters.

## 2.79.0

### Minor Changes

- d21f6db: The edge bar's panel is resizable (#5519): a handle on its inner edge, dragged or moved from the keyboard (a `separator`: arrows, Shift, Home, End), within `minWidth` (default 18rem) and `maxWidth` (default 60vw, never past 92vw); a double click goes back to `width`. The browser keeps the width; pinned, the page's room follows it. No handle on a narrow screen; `resizable: false` takes it away. `useEdgeBar().width` and `resize(px)`.

### Patch Changes

- 44cdfc5: The edge bar's panel keeps its open state across navigation (#5518): a page that gives no panel no longer closes it (the bar goes, the panel opens again, on its tab and pinned if it was, on the next page that gives panels); whether it is open is kept for the session, so a reload opens it again; unpinned, a click outside that navigates (a menu link, a row opening a record) no longer closes it.

## 2.78.0

### Minor Changes

- 86f7e60: Dashboards (#5513): the app chooses the smallest and largest card size, `configureDashboards({ cardSizes: { min, max } })` or `<CardsDashboard :card-sizes>`, `'WxH'` up to `6x4` (default 1x1 to 3x2); a card's own sizes are kept within, a default or saved size outside gives the nearest allowed, the picker draws max columns × max rows. The grid's dimensions are CSS tokens on `:root`, overridable for one dashboard with `[data-dashboard="<id>"]`: `--qd-card-min`, `--qd-card-row`, `--qd-cards-gap`, `--qd-cards-columns`; `minCardWidth` defaults to the token. `cardBounds`, `sizesWithin`, `boundCardSizes`, `CARD_LIMIT` exported.
- 7dde4b2: The edge bar's panel can be pinned (#5511): a pin in its head keeps it beside the page, which makes room for it, and a click outside, the focus leaving and Escape no longer close it (the chevron and the open tab still do). It stays open from page to page; the browser keeps the pin, open and on its tab, across a reload. No pin on a narrow screen. `features.edgeBar.pinnable` (default true), `useEdgeBar().pinned` / `docked` / `pin(on)`, `QdEdgePanel` `v-model:pinned` and `pinnable`.

## 2.77.1

### Patch Changes

- 34aa6d9: The edge bar (#5509): its tabs are one strip of joined handles, the chevron at its outer end, at the top or the bottom of the bar (`tabsAt`); the tabs and the panel slide as one drawer, in a single slower motion (`--qd-edge-duration`, 0.32s), where the panel used to slide in while the tabs jumped. Closed, the panel is hidden and inert; its content stays drawn until the drawer is shut.

## 2.77.0

### Minor Changes

- 1968bf1: The edge bar (#5506): a thin bar on an edge of the layout, its chevron and badged tabs hooked onto it, a panel over the content, full height. `features.edgeBar.panels(context)` gives the panels for the page's context (the stack's entity levels, the domain, the route, the user), called again when it changes: global panels always, contextual ones in theirs. Badges stay live while it is closed; the open tab is kept across pages while still given, else falls back; tab, chevron, Escape and a click outside; focus in and back; tablist; full width under `narrowAt`. `useEdgeBar()` opens a panel from a page; `QdEdgeBar` and `QdEdgePanel` for a layout of the app's own. Docs: edge-bar.md.

## 2.76.0

### Minor Changes

- ae87979: A dashboard card's size is width × height, `'1x1'` to `'3x2'` (#5503), picked on a small grid instead of the Small / Medium / Large choice: hovering or dragging from its corner lights the rectangle, a click or a release picks it, the sizes the card does not allow greyed out, the keyboard too (arrows, Enter, Escape). A card two rows high spans two grid rows; its body reads the slot's size with `useCardSlotSize()`. `card.rows` sets a block's default height; `sizes` takes `'WxH'`, `s`, `m`, `l` still read as `1x1`, `2x1`, `3x1` (saved arrangements included). `CARD_SIZES` now lists the six sizes; `cardSize`, `cardRows`, `cardSizeParts`, `normalizeCardSize`, `CARD_MAX` and `QdCardSizePicker` are exported.

## 2.75.1

### Patch Changes

- 98b2714: A settings page's breadcrumb (#5501): the section step links to the settings home, on that section (`#settings-<slug>`, the id each section of `QdSettingsHome` carries, scrolled to on arrival). It is left out when it repeats the home's name (case and accents aside) or when the settings menu has a single section.

## 2.75.0

### Minor Changes

- 07eae07: The settings home (#5500): `settingsMenu.home: true` mounts qdadm's own settings page (`QdSettingsHome`, the settings menu's entries as cards by section, as the menu shows them) as `settings-home` on `/settings` (`/settings-home` when the app has a `/settings`); `home: 'route-name'` names the app's own. The settings menu's first row leads to it and it opens the settings menu. Every settings page's breadcrumb starts from it: « Home › Settings › Section › Page », set by `settingsMenu.breadcrumb` (`'section'` default, `'home'`, `false`); a route's own `meta.breadcrumb` keeps it. `useNavigation()` gives `settingsSection`.

### Patch Changes

- b7b4500: A section of the same title in the main menu and in the settings menu folds on its own: the settings menu keeps its folds under keys of its own (`settings:<title>`), the main menu's saved folds unchanged. navigation.md says how to have such a section in both menus: `menu: 'settings'` on the entries, the section left out of `settingsMenu.sections` (#5499).

## 2.74.0

### Minor Changes

- 99ca3d9: QdMultiFilter's open list is as tall as the room between the filter and the edge of the window it opens towards (14rem at least), instead of PrimeVue's fixed 14rem; `scrollHeight` on the filter sets it instead. Group headings are more compact. `badgeColor(tone)` is exported, for an app's own filter that draws badges (#5470).

## 2.73.1

### Patch Changes

- 65ae6aa: A JavaScript app builds again: `QdMultiFilter` declares its props at runtime instead of `defineProps<QdFilterProps>()`, whose imported type made the app's build load TypeScript ("Failed to load TypeScript, which is required for resolving imported types", 2.73.0). The consumer smoke test now also builds an app without TypeScript (#5469)

## 2.73.0

### Minor Changes

- 7edefcd: List filters of several values, and of the app's own (#5467):
  - `multiple: true` (or `type: 'multiselect'`): the value is an array, none chosen is off; drawn by `QdMultiFilter` with the choices under their `group` headings (a heading toggles its group), a `badge: { label, tone }` per choice, the chosen ones as badges then « +N » when closed, and a search past 8 choices. Comma-joined in the address, kept as an array in the session, filtered as `$in` locally; `dependsOn` keeps the values still among the new choices; endpoint choices keep `group` and `badge`.
  - `component`: any filter drawn by the app's own component under the filter contract (props `modelValue`, `filter`, `options`, `loading`, `atDefault`; `update:modelValue` back, wrapped into an array for a `multiple` filter); `useFilterModel`, `QdFilterProps`, `QdFilterEmits`; `describe(value)` names it in "Save this search" and a run.
  - `ApiStorage` sends an array comma-joined by default (`types=a,b`), whatever the HTTP client; `arrayFormat: 'repeat' | 'brackets' | 'client'` (or per parameter) for other backends. An app that relied on axios's `types[]=` for an array filter sets `arrayFormat: 'client'`.
  - The filter bar's Clear returns each filter to its default (a defaulted filter was left as a choice of none since 2.70), and shows only when a filter is off its default.

## 2.72.0

### Minor Changes

- e0c0f24: The sidebar collapsed to its icons: each entry of the main and settings menus gets a tooltip on its right and an accessible name, « Section › Item » (its label alone without a section title); nothing added expanded or on a phone (#5465)

### Patch Changes

- 29d2ea1: `query()` honours `cacheTtlMs`: an expired cache is dropped before it answers, so a list (which reads through `query()`) reads again past the TTL instead of serving its first read forever (#5464)
- ad709a9: Docs: `docs/storage.md`, a storage's list contract: what `list(params)` receives (no offset), the `{ items, total }` it must return and what a wrong total shows, where `ApiStorage` reads the total (header, then body) and its `paramMapping`, when the manager pages from its local cache (under `localFilterThreshold`, decided on an unfiltered read; off without `supportsTotal`), a storage of one's own with the `Headers.get()` pitfall, and tests to copy (#5463)

## 2.71.0

### Minor Changes

- 7b9bb5e: Entity lists show a refresh button at the end of the filter bar: the rows read again past the entity's cache, the page, filters, search and sort kept, spinning and disabled while it reads. Shown by default: `refresh: false` on `useListPage` hides it, `features.lists.refresh: false` on every list (a list's own `refresh` wins). `list.refresh()` and `list.refreshing` for the app's own trigger (#5462)

## 2.70.0

### Minor Changes

- 92b1c30: A domain declares `sources`, reads its indicators share: an indicator names one with `source` and takes its part with `value(data)`, in place of its own `load()`. One read per `refresh` whatever the number of indicators, its error on each, the answer reused while fresh when the bar comes back; `entities` names what it is derived from, and a change to one of them (a local write, the live stream, `invalidate()`) reads it again, coalesced. An unknown source is warned and marks the indicator (#5461)
- dcd9ffa: A list filter with a `default` emptied on purpose is written explicitly in the address (`tasks.state=null`) and kept as null in the session: read back as null, not given its default again, one change one load; Clear filters still returns it to its default. The token is the entity's `filterEmptyValue` or the filter's own `emptyValue` when set, read back as null too (#5460)

## 2.69.0

### Minor Changes

- a68c458: A list filter's choices: `list.setFilterOptions(name, options)` sets them from the app at any time (with "All", no loader overwrites them); `optionsFromCache` builds them on an empty list and with a value already set (the processor's and that value's, kept only once complete), where the dropdown stayed empty; the value filtered on is always among the shown choices, as its raw value when they lack it (#5457)

## 2.68.0

### Minor Changes

- f6fc9b2: The run bar's keys are configurable: `features.run.keys` for the app, `RunInit.keys` per run (kept with it), `{ prev, next, back }`, a `KeyboardEvent.key` each, `null`/`false` for none; the buttons' hints and `aria-keyshortcuts` follow (`RunKeys`, `resolveRunKeys`, `DEFAULT_RUN_KEYS` exported). **J and K swap by default: J previous, K next** (left and right on the keyboard, as the bar reads); L back (#5454)
- c8eb5e0: The run bar's strip takes the app's colours per item: `RunItem.tone` while it is to do, `doneTone` once done (`critical`/`danger`, `watch`/`warn`, `good`/`success`, `info`, `neutral`/`secondary`, or the app's own `--qd-tone-<name>`; `runToneColor` exported), today's colours without them; the current segment keeps its colour, with a neutral ring and a taller shape instead of the accent outline (#5455)

## 2.67.0

### Minor Changes

- bb37d6c: The run bar is a slim line at the content's foot, drawn like the domain bar's toolbox: AppLayout hosts it (sticky at the bottom, flush, the side menu's height, no card), the pages draw theirs only without AppLayout (`RUN_BAR_HOST`, `placement="foot"` for a custom layout); "Back to the list" (L) ends the run and returns where it started, hidden when there is nowhere to go back; the details and a 3px strip on the same line; on a phone, icons only (#5453)

## 2.66.0

### Minor Changes

- 66c1977: A list's row band can sit above the row's cells: `rowBandPosition: 'above'` (ListPage prop, useListPage option; default `below`) draws it as a header line, still one object with its row (one hover, one selection, its stripe, the separator after the row), a click in it a click on the row, the row described by it; a list that groups its own rows keeps the band below, with a dev warning (#5451)

### Patch Changes

- 4bf5727: A list row's icon actions sit closer: 2rem round buttons, 2px apart, instead of PrimeVue's 2.5rem icon-only buttons 4px apart; scoped to `.table-actions`, the icons keep their size (#5450)

## 2.65.0

### Minor Changes

- 7beaf20: Rich dialog (#5445): a generic modal with no business meaning (what's new, a licence, a charter are uses of it). `useRichDialog().open(options)` returns a Promise of `{ action, values }`, and opens are queued one at a time; the kernel and `<QdadmRoot />` mount the host. `QdRichDialog` is the same as a component.
  - Blocks stack in a scrolling area. Each is drawn by a content handler: native `text`, `markdown` (marked) and `html`, both sanitised with DOMPurify and loaded on first use, or the app's own (`registerDialogContent`). An unknown kind is warned and skipped.
  - The action area holds declared buttons and controls. Controls use native `toggle` (default) and `checkbox` handlers, or the app's own (`registerDialogControl`), and their values come back in the result. Alternatively, the app's own footer (`footer` / `#footer`) receives `read`, `ready`, `values`, `resolve` and `close`.
  - `readToEnd` and `required` controls gate the `requiresRead` buttons, with a hint linked for screen readers. `dismissable: false` turns off Escape and ×.
  - New dependencies: `marked` and `dompurify`.
  - The sidebar version can open something: `app.versionAction` makes it a button and `app.versionTo` a link (e.g. to the app's what's new), named and with a tooltip "What's new (v…)" (`core.app.whatsNew`, or `app.versionLabel`). Without them it stays a plain text.
- 83072f5: Item page actions (#5444): `items` makes an action a split button, its own button with a chevron zone joined on its right that opens a menu of related gestures. The menu lines up with the button (its right edge when the button sits on the right of the window), opens upwards when there is no room below, and is appended to the body. Entries take `label`, `icon` and `tooltip` as functions of the record, plus `visible`/`disabled` from the action's context and `severity`. Hidden entries are left out, and with none left the action is a plain button. Without `onClick`, the button only opens the menu. The chevron has `aria-haspopup`/`aria-expanded` and a label ("More actions: Copy"), and Escape gives the focus back to it. `QdActionButton` is exported.

## 2.64.2

### Patch Changes

- b96af8c: Breadcrumb (#5443): on the home page the trail is Home alone, whatever domain the page resolves to (no "Home > Overview > home"). `homeRoute` takes `meta` and `props`, set on the page's route. A route crumb nothing names (no `meta.navLabel`, `meta.title` or `breadcrumb.<route name>` in the catalogue) is left out instead of showing the raw route name, with a warning in development.

  On a domain's own board, the trail no longer says the domain twice ("Home > Library > Library"): the domain crumb, without a link on its board, is now recognised as the board crumb that follows.

## 2.64.1

### Patch Changes

- af840fb: Domain bar (#5442): going compact on the scroll no longer makes the page flicker. The bar lost the height of its cards row, and the browser's scroll anchoring (or the scroll clamped on a short page) brought the top back into view, so the bar flipped full and compact in a loop. A spacer under the bar now keeps the height it lost, in the same render as the compact bar, and goes with it back at the top; a compact the person chose keeps none.

## 2.64.0

### Minor Changes

- 6e127c9: Charts (#5441): the `viz` block stacks areas as well as bars (`stacked: true`; `chart: 'stacked'` stays stacked bars), its range over the pile. `registerChart(name, Component)` lets the app draw any `chart: '<name>'` with its own component (series read, colours as CSS values, height, thresholds, the domain bar's mode); a name nobody registered draws a line, with a dev warning. The `metric` card takes `options: { chart, stacked }` (a line by default, so a high, flat series no longer fills its pill as a block) and N series in `data.series` (`{ label, points, tone }`); its domain bar pill builds the same chart, its tooltip giving each named series' last value, and a larger card with several series draws the full chart with its legend. The `trend` card takes `options.chart`.

## 2.63.0

### Minor Changes

- 23b1991: useListPage: `sessionKey` (#5440), the key a list's session memory is kept under: its filters, search, and the sort the default composition keeps in the session. Default: the entity, shared by every list of it; give one per page when several lists show one entity (one per universe). The address keeps the entity's prefix, so links and saved searches do not change; #5425 and #5428 follow the key. The demo's genre books page has its own.

## 2.62.0

### Minor Changes

- 7257ec9: Dynamic domain indicators (#5438): `title`, `icon` and `to` take a value or a function of the indicator's data, read again at each read (pill, mini card, tooltip, screen-reader text, the nav badge, an app component's props); `visible(data)` leaves a slot out, full or compact, once its data is read. The card reads only the fields its schema declares, so the data may carry more for these functions (a "top N" slot's label and link). The demo's library bar has a "Top: <genre>" indicator and a slot left out while empty.
- f82b973: ListPage: row bands (#5437). A `#row-band="{ data, index }"` slot draws a full-width band under a row's cells, across every column, for the rows `rowBand(row)` picks (a `useListPage` option or a ListPage prop; every row without it). Rendered on the DataTable's row expansion, always open, with no expander. The row and its band read as one object: no border between them, one hover and one selection, a click in the band is a click on the row (not on the band's own links and buttons), and the row is described by its band (`aria-describedby`). Sorting, paging and runs are unchanged. The demo's books list bands its classics.
- da0844b: Show-page actions take a `tooltip` (#5436), like the row actions: a string or a function of the record, read at each render, shown on hover in the header and the footer. A disabled action keeps it, on a focusable wrapper carrying the text in its aria-label. No tooltip when absent.

### Patch Changes

- d04f339: QdDomainBar, full: a space above the row of indicator cards (#5433), `--qd-domain-cards-gap` (0.5rem), the same in the toolbox and the card look; the bar's line gap is now `--qd-domain-bar-row-gap` (0.5rem, 0 in the toolbox). The cards no longer touch the navigation line in the toolbox look. Compact is unchanged.
- e83f2a1: QdDomainBar, compact: the indicators lose their pill (#5434), no border and no rounded frame, inline like the nav entries; a thin vertical separator stands between two of them and after the navigation (`--qd-domain-pill-separator`). The status stays in the badge's and the sparkline's tone. The full bar's mini cards are unchanged.

## 2.61.0

### Minor Changes

- 1c8a158: useListPage: cascading filters (#5427). `addFilter(name, { optionsEndpoint | optionsEntity, dependsOn })` reads the filter's choices again when one of the filters it depends on changes, with their values (`params` of the endpoint request, `filters` of the entity's list; a name list or a `{ filter: 'param' }` map). The old choices stay shown while loading (`_optionsLoading`), a late answer is ignored, and a value no longer offered is cleared the usual way (list reloaded, address and session updated, the cascade going on); `validate(value, { options, values })` decides instead whether it stands. The demo's books list has an author filter depending on the genre.
- 550ebd5: The domain bar extends downward when full (#5424): its indicators become a row of mini cards under the title and the navigation (title on top, value large, a metric's sparkline across, status as a side bar; `--qd-domain-card-width`, `--qd-domain-card-min-height`, `--qd-domain-card-viz-height`). Compact keeps its pills, now with their sparkline while the line has room (dropped when short of room, `data-fit="tight"`), the title in the tooltip. No shadow in either mode (`--qd-domain-bar-compact-shadow` now `none`).
- ee6794b: useListPage: an address that names at least one of the list's filters (or its search) now describes a whole state (#5428). The session's other filters go back to their default and its search goes, instead of being merged in, except the filters declared `keepFromSession: true` (preferences that stay whatever the link). A bare address still takes the session back. The list also follows its address when it changes under it (a link to the list while already on it, Back), under the same rule. Behaviour change: a link that relied on inheriting the session's other filters now shows only what it names.
- 5cc5cdf: useEntityItemShowPage: actions see the record (#5430). `visible(ctx)` and `disabled(ctx)` receive `{ data, canEdit, canDelete, loading }` (`data` the record shown, `null` while it loads); `label`, `icon` and `severity` accept a function of the record, read at each render. Backward compatible: the old signatures keep working. `ActionConfig<T>` and `ShowActionContext<T>` are typed by the page's record. crud.md gains "Actions on an item page" (placement, order, record-dependent gestures, external links, and why gestures belong in addAction rather than the #toolbar slot).

### Patch Changes

- 1ccc0fb: The list's filter bar wraps (#5432): with many filters, they flow onto as many lines as needed (each about 12rem, its min-width kept, never wider than the bar) instead of pushing "clear filters" and the search's bookmark past the frame. Those two sit together at the end of the last line, inside the bar, and move down as a pair. No horizontal scroll at any width.
- c2c27f4: Item pages reload when only the record id changes on the same route (#5431). `/books/A` to `/books/B` (a related-record link, the favourites or recents card, Back) kept the page and, with it, record A on screen. `useEntityItemPage` now empties and reads the new record; a late answer for the one left is dropped. Edit pages already did, behind the unsaved-changes guard.
- bca8f1c: QdSaveSearch: the search's name is asked in a popover anchored to the bookmark (#5429) instead of an inline form that ran past the window's right edge. It is placed where it fits, width `min(24rem, 100vw - 2rem)`; Enter saves, Escape or a click outside closes, the focus goes into the field and comes back to the bookmark (`aria-haspopup="dialog"`, `aria-expanded`). Same in both places, `'filters'` and `'header'`.
- bc2abef: useListPage: filters and a search restored from the session now go into the address once the list is mounted, by `router.replace` (no history step), when the address does not carry them (#5425). A list reached by a bare address (`/tasks` from the side menu) no longer shows filtered rows under an unfiltered address: a copied link keeps the filters, and the app's `domainResolver` sees them again.

## 2.60.0

### Minor Changes

- 947b27e: Domain bar indicators know the bar's mode (#5422): each pill says `data-mode` (`full` or `compact`), a card's pill form receives the mode (`pill(data, options, locale, mode)`) and may return `blocks` drawn after the badge; `metric` draws its `series` as a sparkline in the full bar only (option `spark`, size from `--qd-domain-pill-viz-width` / `-height`). An indicator may give its own `component` (props `{ data, options, status, mode, title, icon, state, value, count }`, `card` then optional) and `compact: { options, component }` overrides for the compact bar.

## 2.59.0

### Minor Changes

- 389f86b: Cards are now built from blocks (#5414).
  - **The blocks.** Six kinds:
    - `value`: the number, its change, or now against then;
    - `viz`: a small chart in the style of Munin;
    - `list`: hot lines, a queue, a feed or a ranking;
    - `text`;
    - `progress`: a goal's pace or a bullet graph;
    - `parts`: one split bar with its legend.
  - **The `viz` block.** Light SVG with no library. It draws lines, areas, grouped bars or stacked bars, with one or several series over time. Warning and critical thresholds are drawn as dashed lines, and a band of normal can be shown with the points outside it marked. At size `s` it is a sparkline. At `m` and `l` it adds a time axis (24h, 7d or 30d), the y range, a legend and a tooltip for each column, opened by hovering or with the arrow keys. Screen readers hear a summary of each series.
  - **Three ways to compose:**
    - the new `blocks` card type, `data: { blocks: [...] }`;
    - `envelope.blocks` (or a dashboard block's `card.blocks`), which draws blocks under any card's own body;
    - `registerCard({ type, meta, schema, blocks: (data, options, size) => [...] })`, a type declared by its blocks, with no component.
  - **Validation.** Each block is checked against the schema of its kind, and a block that does not fit says which field is wrong.
  - **The built-in types.** `metric`, `trend`, `queue`, `feed`, `goal`, `bullet`, `compare`, `ranking` and `split` are now rebuilt from the same blocks. Their data, options and CSS classes are unchanged.

- 47f66cb: A new `flash` block for cards (#5414): a "flash info" banner carrying an urgent message about the card, such as a source that is down or a threshold that was crossed.
  - **Placement.** `place: 'top'` draws it under the header and `'bottom'` above the foot. That holds wherever the block is declared: `envelope.blocks`, a dashboard block's `card.blocks`, or the data of a `blocks` card.
  - **Shown in every state.** The banner appears even when the card cannot draw its body, for example when it is unreachable.
  - **Levels.** Each message is `info`, `warning` or `critical`, with the card's tones and icons. The most serious message comes first, and a critical one is announced as an alert.
  - **Links.** A message can link to a route with `to`.
  - **Dismissing.** With `dismissible`, the reader can close the banner. Add an `id` to keep it hidden for the rest of the browser session.

- 41dc992: A page's domain is now part of the context stack, and the app can decide it (#5412).
  - **In the stack.** The kernel resolves the domain at each route change, and the active stack holds it beside its entity levels. `useActiveStack().domain` gives the domain level, `{ type: 'domain', name, source }`. `context` gives the domain followed by the entity levels. The domain bar and the breadcrumb read the domain from the stack, and the breadcrumb shows it right after Home.
  - **`?domain=<name>`.** The default rule reads it after `meta.domain` and before the entity and the module.
  - **`features.domainResolver(route, { fallback, previous, stack, record, loading, getDomain })`.** It has the last word: it returns a domain name, `null` for no domain, or `undefined` to keep what the default rule found. `record` is the record the page shows, as loaded for the breadcrumb (no request of its own), and the resolver is called again when it arrives. While it loads, `undefined` keeps the domain shown, so the bar does not blink.
  - **Kept from page to page.** When a page's domain comes from `?domain=`, every navigation along the same record chain (its list, its records, their edit pages, their children) carries that domain in `?domain=`, so it survives a reload or a shared link. A side-menu click leaves the domain. A domain the resolver chose is not written into the address. A change of domain is signalled on `stack:domain`.
  - **For the app's own links.** `withDomain(to, name)` and `useDomainLink().withDomain(to)` add a domain to a link the app builds itself.

### Patch Changes

- 3093b1c: A card's footer no longer pushes its buttons past the card's edge (#5413). When there is not enough room beside the footer text, the CTA zone wraps onto its own line, right-aligned. A link or action label too long for the card is cut with an ellipsis and its icon stays visible. The full label is kept in the button's `title` and `aria-label`.
- fbecb8e: The settings menu shows its section titles again even when it has only one section (#5418), so the open menu always shows which menu it is. Before this, a menu with a single section, and without the back row that is now off by default, had no title at all. `features.settingsMenu.flat: true` still hides every section title.

## 2.58.0

### Minor Changes

- 83a0c2f: The settings menu behind the gear is lighter and has its own colours (#5410). It no longer draws a back row at its head: the gear and Escape bring the main menu back, and `features.settingsMenu.back: true` restores the row, which now reads "← Menu". A section alone in the menu has no title, since the title would repeat the menu's name. When there are several sections, each keeps its title, and `settingsMenu.flat` forces titles off (`true`) or on (`false`). While open, the menu uses a deeper blue with light electric blue accents, and the gear takes the same accent. The colours come from themable `--qd-settings-menu-*` CSS custom properties, and `settingsMenu.tone: false` keeps the main menu's colours instead.

## 2.57.0

### Minor Changes

- 0582626: Every card has a CTA zone in its foot holding all its gestures: `envelope.links` (`[{ label, icon, to | run | onClick }]`), the app's own buttons from a `#cta` slot, and the main action; a dashboard block's `card.links` reaches the card it draws. `QdFavoritesCard` and `QdRecentCard` take `moreTo` (the app's full list) and `more: 'overflow' | 'always'` for a "See all (N)" link; the Favourites card then drops its "+N" line.

## 2.56.0

### Minor Changes

- 75ab3bf: The domain bar's default look is now `toolbox`: one low line glued to the top edge of the content, full width, a rule at the bottom, drawn like the side menu (its sizes, square entries, the current one tinted and underlined). `look: 'card'` keeps the card. The `ribbon` look of 2.55 is withdrawn: it draws the toolbox, with a warning in development; its `--qd-ribbon-*` properties are gone, the toolbox's are `--qd-toolbox-*`.
- 6632ec6: Favourites have one symbol, the bookmark (filled once a favourite), icon alone with its words in aria-label and tooltip, for a page and for a search; a list's search bookmark sits in its filter zone, and a click on a saved one takes it out again. The look is the app's: `features.favorites` (`icon`, `iconActive`, `saveSearch: 'filters' | 'header' | false`, `labels`), each use overriding it by props (`icon`, `iconOn`, `labelled`, ListPage's `save-search`, QdFavoritesCard's `icon`).
- 579be24: `QdTabs`: tabs on a page of the app's own, over PrimeVue's Tabs. The current tab is in the address (`?tab=…`, replaced, so no history entry), a badge per tab (`QdBadge`, toned, hidden at zero), a tab with `permission` is not drawn for a user without it, and a panel mounts when first opened, then stays. `v-model`, `query` (or `false`) and `lazy` are its props.
- 9d962b3: A settings menu behind a gear at the foot of the side menu: entries with `menu: 'settings'` (`ctx.navItem`, `ctx.crud` nav) or whole sections named in `features.settingsMenu.sections` leave the main menu for it. It shows for whoever sees one of its entries and passes `features.settingsMenu.visible(user)`. A click slides the main menu away (a swap under reduced motion); the gear is a button with `aria-expanded`, the closed menu is inert, the focus follows; a settings page opens it by itself. `useSettingsMenu()` and `QdSidebarMenus` for layouts of an app's own.

## 2.55.0

### Minor Changes

- ad92df6: The domain bar gets a `ribbon` look: a panel glued to the top edge of the content, full width, a rule at the bottom, its pages as tabs, the current one merged into the panel; compact on scroll keeps the edge. Per domain (`ctx.domain(name, { look: 'ribbon' })`) or for the whole app (`features: { domainBar: { look: 'ribbon' } }`); the card stays the default. Both looks are drawn from CSS custom properties (`--qd-domain-bar-*`, `--qd-ribbon-*`) an app changes in its own CSS.

## 2.54.0

### Minor Changes

- 7e9fc7f: Cards: a × beside each favourite in `QdFavoritesCard` removes it at once, the line staying a few seconds with an Undo (`removable`, on by default; the generic `favorites` type takes ids and emits `remove` / `restore`). Every card may show an icon before its title: `envelope.icon`, default the type's own from its sheet (`favorites`, `recent`, `agenda`, `feed`, `queue`), `null` for none. A record's star waits for the record: no more favourite named "View Task"; a record without a label is named by its id. Long favourite labels are cut with an ellipsis.

## 2.53.0

### Minor Changes

- 31c81fc: A domain's bar (#5389). `ctx.domain(name, { label, icon, to, nav, indicators, entities })` declares a domain once; `QdDomainBar` is drawn at the top of the content area of each of its pages (the routes of the module that declares it, the pages of the entities it lists, any route whose `meta.domain` names it), through the `_app:domain-bar` zone. Its navigation marks the current entry; its indicators are mini cards, each of a registered type read from its own `load` (with a `refresh` period) or `data`, checked against the type's schema and drawn as a pill; a count shows as a `QdBadge`, toned by the card's status (`watch`, `critical`) and hidden at zero, and a nav entry shows an indicator's badge. Compact: one line of icons and badges, on its own once the page scrolls (the bar is sticky) or by a toggle kept per account. A card type gets a pill form with `registerCard({ pill })`; `metric`, `queue`, `goal`, `compare` and `split` have one. `ctx.routes()` now tags each route with its module (`meta.module`).

## 2.52.0

### Minor Changes

- 85a1589: `CardsDashboard` gets a catalogue, cards with parameters, the size each person picks and named sections (#5348, lot 3 of #5337). A block declared `card: { repeatable: true, params }` is added from "Add a card" as many times as wanted, each instance with its parameters (a form drawn from the JSON Schema, checked before the card is added) merged into the block's props; a classic `Zone` does not show it. The catalogue also lists the hidden cards. Each card's bar has its size (`s`, `m`, `l`, among `card.sizes`) and, with sections, its section; "Add a section" groups the cards under names, edited in place. The arrangement is now `v: 2` (`sizes`, `sections`, `sectionOf`, `instances`); a v1 one migrates as it is, and an instance whose block is gone or whose parameters no longer fit is dropped.
- 6186b0a: Ready-made dashboard cards (#5339, lot 1 of #5337).
  - `QdCard`, the envelope every card shares: title, status (`critical | watch | good | info`, a side bar, a hue and a word), source and freshness, the surface link to the domain's board and the main action (`{ verb, count, mode: 'next' | 'list', to | run | onClick }`), the `loading`, `unreachable`, `empty` and `invalid` states, sizes `s | m | l`.
  - `registerCard({ type, component, meta, schema })` and `QdCardView`: a card type ships its sheet and the JSON Schema of its data; data that does not fit draws the `invalid` state with its reasons instead of breaking the board.
  - The generic cards `metric`, `queue`, `goal` and `bullet`, data only, drawn in SVG and CSS.
  - `QdCardsGallery`: every registered card in each size, state and theme.
  - The `qdadm-cards` CLI and `@quazardous/qdadm/cards/tools` (`writeCardsIndex`, `checkCards`): the index and the bestiary (`docs/cards.md`) generated from the sheets, and their check.

- 0acd437: Eight more generic cards (#5355, lot 5 of #5337), each with its sheet, schema and example, in the index, the bestiary and the gallery: `compare` (two values and the change, in points or percent), `trend` (a curve with its band of normal, the points outside marked and counted), `ranking` (the first N, with optional bars), `split` (a total, one stacked bar with a fixed palette by rank and "others", each part written), `funnel` (steps scaled to the first, the loss between steps in words), `heat` (a grid on a five-step sequential scale, each cell's value in its title), `agenda` (what is coming, a time today, "tomorrow", a date) and `feed` (what happened, the latest first, a status as a mark and a word).
- e8982df: `QdDomainBoard`, a domain's board (#5352, lot 4 of #5337): the level between a dashboard and a list. The app declares typed blocks on a grid of 12 columns: `kpi` (a number, its note, its status as a side bar and a word), `breakdown` (bars scaled within each group, the value written), `top` (a small table with text, mono, tags, number and spark columns, each row opening its item, a "more" link) and `timeline` (one bar per day or hour, the latest outlined, the total and its change on the period before). Each block takes `data` or reads its own with `load()`, and draws its own loading, unreachable (with a retry), empty and invalid states, its data checked against the type's JSON Schema; the header gives the source, its freshness and a link. `registerBoardBlock()` adds a type of the app's own.
- 4544111: Favourites and recents (#5349, lot 3b of #5337). A star beside the page title (`QdFavoriteStar`, drawn by `ListPage`, `ShowPage` and `FormPage` in edit mode, `:favorite="false"` to turn it off) adds the page to the person's favourites; "Save this search" on a filtered list keeps the list with its query under a name. The show and edit pages record the records opened lately (at most 20); a deleted record leaves both. They live in two entities the app declares, `favorites` (`{ kind, label, to, entity, at }`) and `recents` (`{ entity, itemId, label, to, at }`), read and written through their managers; `configureFavorites()` names others or turns one off, and without the entity the star does not show. `useFavorites()` and `useRecent()` read and change them; `QdFavoritesCard` and `QdRecentCard` show them live, through the new built-in card types `favorites` and `recent`.
- 355de46: `homeRoute: { name, component, path }` gives the home page an address of its own: the page is mounted on `path` and `/` redirects to it, so a link to it survives a change of home. Without `path`, the page still lives on `/` only, and development warns about it. The breadcrumb's house icon and the 404 page's "Back to Home" now follow the home route the app declares, whatever its name (#5365).
- 5b6d32e: A run walks a set of items one after the other from their edit or show page (#5343). `QdRunBar`, drawn by `FormPage` and `ShowPage` when the URL carries `?run=`, says "Book 3 of 14 to process" with the filter and the order, has Previous / Next (and K / J), and a strip of done, urgent and current items. In a run, a form's Save & Close becomes "Save and go to the next"; at the end, the run says so and goes back where it started. Runs start from a filtered list on their own (opening a row walks the list's rows), from `list.startRun()`, from a card's `action.run`, or from `useRun().start()`. Leaving a changed form for another record of the same page now asks first, as leaving the page does.

## 2.51.0

### Minor Changes

- 35ed890: StructuredField and PermissionEditor (#5333).
  - `StructuredField`: a structured face (the slot) and a raw face of the same `v-model`, in JSON or YAML (`format`). The raw faces come with their optional peers' subpaths: importing `@quazardous/qdadm/editors/json` or `@quazardous/qdadm/editors/yaml` registers them. `JsonStructuredField` is now `StructuredField` with the JSON face, its props unchanged.
  - New subpath `@quazardous/qdadm/editors/json` for the JSON editors; `@quazardous/qdadm/editors` stays as its alias.
  - `PermissionEditor` suggests the multi-level wildcards `PermissionMatcher` reads (`**`, `**:read`, `logs:**`, `logs:*:read`), takes a plain `permissions: string[]` besides `permissionRegistry` (`permissionRegistryFromList` exported), and its texts are in the catalogue.
  - A form's delete action is rendered: `FormActions` shows it in the footer in edit mode. `addDeleteAction({ label, icon, confirmHeader, confirmMessage })` gives it its own words ("Revoke"), the confirmation's accept button included.

## 2.50.1

### Patch Changes

- df3383e: Row actions and delete confirmations (#5323): an icon-only row action now has an accessible name, its tooltip label (`ariaLabel` on an action overrides it), so a screen reader says it and a test finds it by role and name. The delete confirmations of the list, form and show pages name their buttons Delete / Cancel from the catalogue instead of PrimeVue's English Yes / No, and the bulk delete's message and title are in the catalogue too.

## 2.50.0

### Minor Changes

- 798ea75: A value shown once (#5319): an entity's `revealOnce: { keys, item? }` takes the values a create answer reveals once (an API key's token, a generated password) out of it before the cache, the postsave hooks and the signals see it. `manager.createRevealing(data)` returns `{ entity, revealed }`, and the create form shows them in the new `QdRevealOnce` dialog (copy button, a warning, "I have copied it") before it navigates, keeping them in the page's memory only. The clipboard code LogStream used is now a shared `copyText` helper.

### Patch Changes

- 6b0cec5: A tabbed item (#4978): inside the `ctx.itemTabs()` frame the breadcrumb no longer repeats the tabs. Its default sibling links and the View mode link are left out (the Details tab is the View), Edit stays. Outside a frame nothing changes.

## 2.49.0

### Minor Changes

- ec2e507: A child page is governed by its parent item: the router guard refuses a `ctx.childPage()` to whoever cannot read the parent (it was open to anyone signed in), `childPage({ permission })` adds a permission on top, and `PageNav` leaves out the links the user cannot open. The guard, the menu and `PageNav` share one rule, `canOpenRoute(route, { orchestrator, checker })` in `@quazardous/qdadm/security` (#4962).
- 94a7168: A tabbed item: `ctx.itemTabs(entity, { header?, details?, component? })` shows an item's pages (its show page, child pages and child lists) as tabs under the item's header, the page in a `router-view` below. The pages are nested under one frame route (`EntityItemLayout`); their names, paths, guards and breadcrumb are unchanged, tabs the user cannot open are left out, and a tab switch keeps the header (#4963).
- a048861: `manager.invalidate(id?)`: the app says a record changed (or the whole entity without an id). The caches drop what they hold of it and every mounted view reads it again, as for a change from the live stream (`source: 'app'`, heard like `'remote'`). A change event carrying an id now drops only that record's detail cache entry; the list cache still goes whole (#4959).
- c13867f: The active stack follows its records: an `entity:data-invalidate` for a record of the stack (its id, or the whole entity) reads it again, coalesced over the entity's `live.coalesceMs`, so `useChildPage`'s `parentData` and the breadcrumb update without a navigation. A read never overlaps another, a pending one is dropped when the stack moves on, and a failed one keeps what is shown (#4960).
- a88ea28: TaskRunner: `task:settled` `{ run, kind, status, meta }` and `task:sequence-settled` `{ sequence, status, meta }` on the signal bus at the end of every run and sequence, and `invalidates: [{ entity, id? }]` on a kind, a run or a sequence: the records a task changed are read again when it ends, whatever the outcome, after an optional `ready()` bounded by `readyTimeoutMs` (#4961).

## 2.48.0

### Minor Changes

- 58ab3c5: Tasks in a row, in one window (#4934). `tasks.sequence(label, steps, { stopOnError, meta, confirm, open, onSettled })` runs tasks one after the other, and a step's `start` gets the previous step's run. `TaskSequenceDialog` lists the steps with their state, duration and a recap. A click shows a step's detail, then "Back to the list". A failure stops the rest, which show "not run", and one toast marks each step. Stop cancels the running step. The tray and the notification zone show the sequence as one line. `sequenceFor(meta)` and `isActive(sequence)` let a page keep its button pressed while it runs. A kind may carry a `start(meta)`: `run({ kind, meta })` then needs no `start`, and a sequence of such kinds goes on after a reload. A kind's `summary(run)` sets a step's recap. The body of `TaskDialog` is now `TaskRunView`, exported.

## 2.47.0

### Minor Changes

- 6d50781: Small additions a newcomer had to write by hand (#4687). `QdPending` shows a retry button next to "Unavailable" when it has a `:read` (`:retry="false"` drops it). `useAsyncRead(loader, { key })` reads again from scratch when the key changes, so the previous record's answer never shows under the next one. A run takes a `meta` (kept across a reload), and the runner finds it again: `tasks.runFor(kind, meta | taskId)`, `tasks.runsFor({ kind, taskId, meta })`. `MockApiStorage` takes `latency` (ms, or `[min, max]`) and `failRate` to behave like a remote server.
- 57c8420: Fixes from a blind-agent audit (#4685).
  - With the debug bar on, a hook or signal payload holding a cycle (a manager that keeps its I18n) no longer makes every save fail: qdadm no longer turns on the event kernel's own tracing, which JSON-stringified each payload.
  - Declared columns are shown: `ListPage` renders `addColumn` / `generateColumns()` columns when the page gives no `#columns` slot, cells by field type, with a `#column-<field>` slot per cell. `generateColumns({ exclude, only })` is new.
  - A record's breadcrumb crumb, and a child page's Details link, open its show page when there is one, rather than its form.
  - Docs: task readers (`step`, `result`, `error`), the child form's parent key (disabled, not hidden), `defaultSortOrder` (-1), permissions as grants and `isOwn` instead of role tests, zones in `Module` classes, the demo README.
- a8fed31: The i18n that docs/i18n.md promised, done (#4686). Entity labels come from `entities.<entity>.label` / `labelPlural` (titles, breadcrumbs, menus), select options from `entities.<entity>.fields.<field>.options.<value>` (forms, show pages, list cells, static filters), booleans from `core.values.yes` / `no`. The default action labels (list create button and row tooltips, show page Edit / Delete / Back, form Save / Delete / Cancel), ListPage's "Actions" header and the search placeholder follow a locale change without a remount. The chosen locale is kept across reloads, per app (`i18n.rememberLocale: false` turns it off). The form's default save label now follows the mode: "Create & Close" / "Update & Close".
- 747a9cf: i18n left over after the first blind audit (#4692). A filter without a placeholder shows its field's label from the catalogue, and its empty choice reads "All <field>" (`core.filters.all`), both following the locale; static options now get that empty choice too (not when they hold a `null` option, nor with `allLabel: false`). Show and form actions take `label: () => string`, read at each render. A run's `label` may be a function, read each time it shows (tray, dialog, end toast). Docs: a child crud's tab reads the child's `labelPlural` unless `label` pins it.
- 8eb2975: A module brings its own grants (#4694): `ctx.grant(role, permissions)` in `connect()` adds default grants to the roles provider (persistable or static), so a feature needs no edit to the app's `main.js`. A role saved from the Roles screen with `createLocalStorageRolesProvider` (or `trackDefaults: true` on a persistable provider) now records the defaults it saw (`defaults_snapshot`): on the next load it keeps its own list plus the defaults added since, while a grant the user removed stays removed. Saves from before keep their list as it is.
- 5d3c610: Waiting states for asynchronous reads (#4665). `useAsyncRead(loader)` returns `{ data, error, loading, ready, pending, load }`: loading from the start, `data` undefined until the first answer (`null` and `[]` are answers), `ready` after the first success, `pending` for a gesture's `:disabled`, the latest call wins, and a failure stops the wait and keeps the last good data. `QdPending` is a neutral spinner badge until its value is read (a muted "Unavailable" when the read fails), `QdPendingZone` an area with a skeleton or a spinner, a readable error with Retry, and a dimmed content while it reads again. Both take the composable as `:read`, set `aria-busy`, and stand still under `prefers-reduced-motion`.
- cf835b7: A show-page action says where it goes (#4693): `placement: 'header' | 'footer'` on `addAction({ … })`; by default `edit` goes to the header and the rest to the footer, as before. Docs and the module template now teach today's shapes: `MockApiStorage` `latency` / `failRate`, the `_template` module (Module class, EntityManager, catalogue, list/show/form), the credo's module, where a call that is not one record lives (a manager method), where a module's own strings go, and `runFor`'s limits.
- 1a6e3bd: Tasks on a record's page (#4695). `TaskRunStatus` shows a run in a line: its status (the dialog's words and colours), progress and step while it runs, the error once it failed, a `#result` slot once it succeeded, Follow to reopen its dialog, and "Not run yet" without a run. `tasks.isActive(run)` tells a run still going. The follow dialog, modal, now closes when the user goes to another page and the run goes on in the tray; `dialog: { keepOnNavigate: true }` keeps it open.

### Patch Changes

- a7da1b7: Option labels in lists (#4686 follow-up): a static filter's options now translate (they looked up the entity's label, not its name, and always missed), and a severity tag shows the option's translated label instead of the raw value.

## 2.46.0

### Minor Changes

- 53f6beb: A running phase no longer looks like a done one when the theme's primary is green (#4662): it is orange, slightly tinted, with a light sweeping its bar (off under `prefers-reduced-motion`). The colours are CSS variables an app may override on `.qd-task-phases`: `--qd-task-running-color` (orange by default) and `--qd-task-done-color` (green).

## 2.45.0

### Minor Changes

- 41b3cc0: The follow dialog shows a task's phases (#4655). A kind's `phases`, read at the log's pace or fixed, give the steps as `{ name, state, started, ended, dur, subs }`, with the states `pending`, `running`, `done`, `failed`, `cancelled` and `skipped`. A frieze above the log shows each step's state, its duration or the time since it started, and folding sub-phases; a failed step stands out. Labels come from `phase.<name>` in the app's catalogue, icons from `phaseIcons`. Log lines may now be `{ text, step, phase }`: picking a step shows only its lines, picking a sub-phase the lines between its markers (LogStream's new `phase` prop). `TaskPhases` is exported.

## 2.44.1

### Patch Changes

- ce248e4: vanilla-yamleditor is on npm: install it with `npm install @quazardous/vanilla-yamleditor` instead of the GitHub release tarball URL (#4429). The peer stays `^0.8.0`.

## 2.44.0

### Minor Changes

- b51f397: The YAML editors move to `@quazardous/vanilla-yamleditor` 0.6, then 0.7 and 0.8 (see below; this release needs `^0.8.0`); its main entry no longer brings `@codemirror/merge`, and the consumer smoke now fails if an app that imports `@quazardous/qdadm/editors/yaml` gets it in its bundle. `YamlConfigEditor` lists the keys a change touches above the review diff (up to 8, then "+N more"; a click goes back to that field), and the keys the other person changed in the 409 dialog. New labels `core.yamlEditor.changedKeys`, `theyChanged`, `moreKeys`.
- b3dfbfc: The YAML editors move to `@quazardous/vanilla-yamleditor` 0.7. `VanillaYamlEditor` and `YamlConfigEditor` take `modes` (the views offered, e.g. `['form', 'text']`) and `modeSwitch` (hide the view buttons). A text that stops parsing now switches to the text view, even outside `modes`, and back to an offered view once it parses; `v-model:mode` follows both moves.
- bac7d2f: The YAML editors move to `@quazardous/vanilla-yamleditor` 0.8 (peer `^0.8.0`, install the v0.8.0 release tarball). Nothing changes in qdadm's API; the text view's line numbers no longer drift after switching from the tree or the form. The lib's linked views (`createYamlDocument`, `mount*View`) are reachable through `VanillaYamlEditor`'s exposed `editor().document`.

## 2.43.0

### Minor Changes

- 0a00d19: `formatBytes(bytes, locale?, units?)` writes sizes in the locale: the number through `Intl` (`1,4 Mo`, `1.4 MB`, no trailing `.0`) and the units of the language, o / ko / Mo / Go / To in French, B / KB / MB / GB / TB otherwise (`byteUnits(locale)`). A value that rounds up to 1024 moves to the next unit. `formatBytes(n)` still works, with the browser locale; English output changes from `1.0 MB` to `1 MB`.

  `useFormatBytes()` formats in the app's language with the catalogue's units (`core.units.bytes.*`); PayloadViewer and EmailPreview use it. ShowDisplay has a `bytes` type, and the show field resolver maps the schema types `bytes` and `filesize` to it.

- 6f71636: The task dialog's log takes its patterns from the layers: `logPatterns: { errorPattern, timestampPattern }` in `configureTasks`, `registerTaskKind` or a `run()`, the kind's over the app's. `null` turns a pattern off (no error flagging, no "N errors" button). The default error pattern now takes whole words only, `\b(error|fatal|failed)\b`: a line naming `shipping_error.php` or `failed_jobs` is no longer flagged as an error. `TASK_LOG_DEFAULTS` and the `TaskLogPatterns` type are exported.
- 91a52cb: The YAML editors move to `@quazardous/vanilla-yamleditor` 0.3, then 0.4 (see below; this release needs `^0.4.0`). `VanillaYamlEditor` has three views: `text`, a technical `tree` (nested `key: value` lines) and `form` (the schema form, previously called `tree`). The default stays the form when there is a schema, the tree otherwise. Code that passes `mode="tree"` to get the form now passes `mode="form"`.

  Valid YAML that is likely a typo (`port :: 8080`, a quoted key with spaces around it) is flagged as a warning, which never blocks a save; the new `lint` prop (default `true`) turns it off. `YamlConfigEditor` gains the `mode` and `lint` props, passed to its editor. New labels in `core.yamlEditor`: `form`, `warnings`, `colonKey`, `spacedKey`; `tree` is now "Tree" / "Arbre".

- 327dd91: The YAML editors move to `@quazardous/vanilla-yamleditor` 0.4 (peer `^0.4.0`, install the v0.4.0 release tarball). The form now shows value labels (`oneOf: [{ const, title }]` or `enum` + `x-enumLabels`, titles through the catalogue), schema variants (`allOf`, `if` / `then` / `else`, `oneOf` / `anyOf` with a `discriminator`), and the per-field `readOnly`, `deprecated` (a warning that never blocks a save) and `examples`. No change in qdadm's own API.

## 2.42.0

### Minor Changes

- cc09e67: CardsDashboard: the app chooses where arrangements are kept (#4338), with the `storage` prop or `configureDashboards({ storage })`. A storage has `load(key)` and `save(key, arrangement | null)`, sync or async, so a dashboard can follow the account across devices. `localStorage` stays the default. An async load holds the cards back for a short grace (`loadGrace`, 150 ms), so a quick answer shows without a flash of the default order. A failed load keeps the defaults. An edit is saved once, on Done (or Reset), instead of at each move. A failed save shows a toast and keeps the edit open. `useCardsArrangement` takes `{ storage, autoSave, loadGrace }`; `commit()` and `reset()` now return a promise.
- bac343e: LogStream: a Copy button puts the whole log on the clipboard (#4344). It copies every line received at the click, as plain text, whatever the search filter or the scroll shows, and says "Copied (N lines)", or why the copy failed. On a page without the clipboard API (plain http) it falls back to the browser's copy command. `copy()` is exposed too. The task dialog's log now downloads as `<kind>-<task id>.log`.

## 2.41.0

### Minor Changes

- 420e8fd: Sessions module (#4336): `SessionsModule` (or `createSessionsModule`) beats every 30 s while the tab is visible and someone is signed in, shows "Also signed in: X (since 10 min)" in the app banner while others are here, and adds a Sessions page under a permission: who is signed in, the paged sign-in history with a notice when it is incomplete, and Close on a session with a required reason. It runs over a `SessionsAdapter`; `restSessionsAdapter(base)` speaks the HTTP contract (heartbeat, list, history, close), with `historyNotice` to map a server's own field.
- 8903005: TaskRunner (#4334): the follow dialog moves by its title bar, resizes by its corner (the log follows) and goes full screen (Escape leaves full screen first); its size, position and full screen are kept per app and restored, clamped to the screen; under 640px it is unchanged. Customisable without a qdadm release: `configureTasks({ dialog, slots, component, tray })` for the app, the same `dialog`, `slots` and `component` on a task kind, then a page's props. TaskDialog has `header`, `before-log`, `after-log` and `actions` slots (with `result`), a kind or the app can replace the dialog, and the tray row takes an `item` slot or component.

## 2.40.0

### Minor Changes

- 19ecfe8: Route guard by permission (#4332): the router refuses a page whose `meta.permission` (a string, or a list needing every entry; a parent's covers its children) is not granted, with the "Access Denied" toast, the `auth:access-denied` signal (`{ path, permission }`) and a redirect to `/`. It waits for a judge's `ready()` and fails closed; without a security checker nothing is checked. `ctx.routes(path, routes, { permission })` sets it on a group, and a route menu entry without its own `permission` follows its route's. A route that carried `meta.permission` for display only is now guarded.

## 2.39.0

### Minor Changes

- 399e73e: Card dashboards (#4320): `CardsDashboard` shows a zone's blocks as cards each user reorders (drag with mouse, touch or pen, or arrow keys on the handle, announced), hides and pins at the top, in an edit mode with a tray of hidden cards (whole and dimmed, or as chips, `hiddenView` and a per-user switch) and Reset. The arrangement is kept in localStorage per dashboard and per user, and reconciled with the declared cards on each load. Any block with an id is a card, so the same blocks serve a classic `Zone`; a new optional `card` field on blocks adds `title`, `required`, `fixed`, `pinned` and `span`. `DashboardLayout customizable` renders its widgets zone this way. New: `useCardsArrangement`, `reconcileArrangement`, type `BlockCard`.
- a6f5586: LoginPage labels (#4326): a `labels` prop replaces any text of the page, with a string (`{name}` placeholders) or a function called at render, over the single label props and the catalogue. In `open` mode the local form gets a title (`localSection`, default "Alternative login"; `''` keeps the bare "or"). Shorter defaults: "Sign in", "My account", "Alternative login" (fr: "Se connecter", "Mon compte", "Login alternatif").
- d65601e: LoginPage, identity provider first (#4321): `sso` puts the provider's button first (`href`, `start()`, or the auth adapter's `beginLogin()`), and `localFallback` makes the local form `open`, `collapsed` or `hidden`. Also new: `providerHome` (a link to the provider's portal), `subtitle`, `brandLogo` (slot `brand`) and `error`. An error from the sign-in flow shows above the button. Without `sso` the page is unchanged.

### Patch Changes

- 4927991: OAuthCallbackPage no longer flashes "no login attempt pending" after a successful sign-in (#4329). It navigates to the destination before emitting `auth:login`, so the app remount that signal triggers happens there, not on the callback. A second mount of the same callback awaits the first completion instead of calling `completeLogin` again, and a used callback opened while signed in (reload, back button) redirects instead of showing an error.

## 2.38.0

### Minor Changes

- c8d8170: Nav: `permission` gates a `route` entry too, not only an `href` one (#4318). A page that is not an entity's no longer needs `entity` to follow rights, so its entry lights on its own page and its children instead of on the entity's list.
- 715a408: YAML editors (#4303), in a new `@quazardous/qdadm/editors/yaml` subpath on `@quazardous/vanilla-yamleditor` (an optional peer):
  - `VanillaYamlEditor`: v-model on a YAML text, with a text view and a form view built from a JSON Schema. Edits keep the file's comments and formatting.
  - `YamlConfigEditor`: edits a live configuration end to end: server check, before/after diff, required reason, save against the revision, a conflict view on 409, history and restore.
  - `restYamlAdapter`: speaks the REST contract for both.

## 2.37.0

### Minor Changes

- db5963f: Top banner (#4200): `app.banner` and `useAppBanner()` show messages in a strip across the top of AppLayout, BaseLayout and LoginPage. The layout and the top toasts start below it (`--qd-banner-height`). With several messages it shows one at a time with ‹ n/N ›. Each message can be closable or not; closing one shows the next, and a closed message with an `id` stays closed for the session. New component `AppBanner`.

## 2.36.1

### Patch Changes

- 6049a7c: The notification badge's activity ring (background work in progress) sits inside the logo's circle instead of around it, where it ran past the sidebar edge.

## 2.36.0

### Minor Changes

- 82a514e: LoginPage reads its strings from the catalogue (`core.login.*`, English and French): field labels, submit button, the "or" divider and the welcome, failure and configuration toasts. Explicit `usernameLabel` / `passwordLabel` / `submitLabel` props still win. New `welcomeToast` prop (default `true`): `false` drops the "Welcome / Logged in as …" toast (#4168).
- 8cd8cec: Running tasks show in the notification zone when it is on: a status item per task (a click reopens its dialog) and the badge activity ring until it ends; TaskTray is then hidden, `tasks: { tray: true | false }` in the Kernel options forces it. Status items take an `onClick`. TaskTray uses the sidebar colours (it was a white box on the dark sidebar). The notification panel and badge strings come from the catalogue (`core.notifications.*`, English and French) (#4171).

### Patch Changes

- 5ffdd62: The page icon declared by the app (`<link rel="icon">` in `index.html`, or set in JS before the mount) is no longer replaced by the qdadm logo when `app.favicon` is not set; the logo is only a fallback for a page without an icon. An explicit `app.favicon` still wins, and `favicon: false` leaves the head alone (#4166).
- ae5e207: TaskRunner: the `useTaskRunner` JSDoc example and the `run()` JSDoc now say that `run()` resolves once the task has started, not when it ends, and show `await run?.finished` and `onSettled` for its outcome (#4167).

## 2.35.0

### Minor Changes

- 9e9c99d: Sidebar user box (#4157): `app.userRoute` turns the user's name and avatar into a link to their profile page (an app route, or an external URL opened in a new tab), and only the sign-out glyph logs out. `app.userAvatar` (default `user.avatar` / `user.avatarUrl`) shows a picture, with the initials when there is none or it fails to load. The logout and profile tooltips come from the i18n catalog. `useUserBox()`, `resolveUserAvatar()` and `isExternalUserLink()` are exported for custom layouts.

## 2.34.0

### Minor Changes

- e6ac16e: i18n (#4147): the breadcrumb (Home, Dashboard, Create), PageNav's Details tab, the list, form and show page actions and titles (View, Edit, Delete, Back), the delete confirmations, MultiStepDialog buttons and NotFoundPage read the catalog (en + fr); a label passed by the app still wins. Messages with a count have singular and plural forms ("1 tâche en cours"). New `tOr(key, fallback, params?)` on `useI18n()`.
- 0f8cc94: TaskRunner (#4147): `run.finished` settles with the run once it ends, and `onSettled(run)` (run option or task kind) is called then. The follow dialog re-reads the task record as soon as its log ends (`LogStream` emits `done`; `getTaskStore().poke(id)` does the same for anything else). `confirm` without `typed` is a plain confirmation, with a primary button; `confirm.severity` sets it.

### Patch Changes

- b55877a: EntityTimeline (#4147): with `gaps`, each gap reads from the row above it in either order, and the first event under a day separator has none, so it no longer sits over the date in `desc`.
- Updated dependencies [e6ac16e]
  - @quazardous/qdcore@1.3.0

## 2.33.1

### Patch Changes

- 0d657a6: fix(styles): an app builds without sass (#4140). `NotificationModule`, which the kernel injects into every app, and `DebugModule` lazy-loaded `.scss` files. `vite build` then failed with `Preprocessor dependency "sass-embedded" not found`, since sass is only an optional peer. Both now load plain CSS: the notifications stylesheet is written in CSS, and the debug bar's is compiled from its SCSS into a committed `styles.generated.css` (`npm run gen:debug-css`, checked by a test). sass is only needed to import `@quazardous/qdadm/styles/scss`.

## 2.33.0

### Minor Changes

- c772810: feat(display): `EmailPreview`, a captured email shown safely (#4113). The HTML part renders in a sandboxed iframe: no scripts, no forms, an opaque origin. A Content-Security-Policy lets nothing remote load, and remote images wait for a "Load images" toggle. Meta refreshes, `<base>` and prefetch hints are removed through an inert `DOMParser` pass, and `cid:` images point at their attachments. The component also shows the text part and the source, the main headers with every header under a fold, and the attachments with sizes, thumbnails and downloads. It takes a parsed email, a Mailpit message through `fromMailpit()`, or raw MIME through `parseMime` from the new `@quazardous/qdadm/email` entry, which needs `postal-mime`, a new optional peer dependency (>= 3).
- c96f448: feat(display): `EntityTimeline`, one entity's history across several actors (#4111). It takes the events as an array, or reads an events entity through its manager and rereads it on a remote change, flashing what is new. Events are ordered by time, with day separators and relative times. Each actor gets a colour and an icon, and actors can be hidden, with the filter kept in the URL through `query-key`. Events expand into a `#detail` slot, and `gaps` shows the time since the previous event or named durations such as "order → ready to ship: 17 h". `map` adapts an app's own event shape.
- 6e78e59: feat(display): `LogStream`, a live tail of a backend log (#4110). It reads a task log as it is written, through offset polling (`poll(from) → { lines, next, done }`), server-sent events, a push `subscribe`, or a finished `lines` array, and keeps following the end until the user scrolls up. It renders ANSI colours (16, 256, truecolor), searches with a "only matching lines" filter, counts and jumps to error lines, dims timestamps, wraps on demand and downloads the log. Only the rows on screen are drawn, so a log of tens of thousands of lines stays smooth. `useLogStream()` holds the buffer for a page that shares one log between two views, and `parseAnsiLine` / `stripAnsi` are exported from the utils.
- 45ad7c1: feat(display): `PayloadViewer` and `PayloadDiff`, captured messages in their own format (#4112). The viewer detects the format from the prop, the content type or the body itself, and renders JSON through `JsonViewer`, XML indented and highlighted (tokenized by hand, never handed to the DOM), CSV as a table (separator detection, quoted and multi-line fields), form-encoded data as key/value pairs, text with line numbers, and binary content as a hex preview with a download. It shows the HTTP method, URL, status and headers when given. A `mask` hook (`maskKeys()` for the usual secrets) hides values before display, copy and download. The diff normalizes both sides (sorted JSON keys, indented XML, sorted form fields) before a line diff, side by side or inline, with unchanged runs folded. With `csv-key`, CSV rows are matched on a column and compared cell by cell.
- 722d3d4: `SdkStorage` runs path requests (#4069). `manager.request('GET', 'distinct/x')`, which `optionsEndpoint` filters make, was read as the SDK method name `GET` and failed with "SDK method 'GET' not found", leaving the filter on "No available options". A new `request: (method, path, options, sdk)` option now carries those calls, usually to the SDK's own client; without it the error says what to pass, and `addFilter` warns by name when an `optionsEndpoint` filter sits on a storage that cannot reach it. Calling an SDK method by name through `request('getStats', params)` is unchanged.
- 23194aa: feat(tasks): a task runner for long backend tasks (#4114). `useTaskRunner().run({ label, start, task, log?, cancel?, to?, confirm? })` queues a task (`start()` returns its id) and follows the task record to the end: through live entities when the task entity is live, with polling as a fallback, or by polling alone. Status names are mapped, and progress, step, result and error are read from the record. A follow dialog shows the status, progress, step, a live LogStream, the result or the error, a link to the task, and a cancel button. Closing it leaves the task in a "running tasks" tray in the sidebar. A toast reports the end. `confirm.typed` makes the user type a name before a dangerous task starts. `taskAction()` turns run options into an action handler, and `registerTaskKind()` lets runs resume after a reload. `AppLayout` mounts `TaskTray` and `TaskHost`; other layouts can mount them themselves.

### Patch Changes

- 48483ba: fix(debug): the debug bar component no longer triggers "Vue received a Component that was made a reactive object" on every page load (#4117). It was held in a deep `ref`, which wrapped it in a reactive proxy; it is now kept in a `shallowRef` and marked raw.

## 2.32.0

### Minor Changes

- 063ac9c: feat(nav): a menu entry can link out of the app. `ctx.navItem({ href })` instead of `route` renders a link in its section. An absolute URL opens in a new tab with `rel="noopener noreferrer"` and a small marker, `target` overrides that, and `permission` hides the link from whoever is not granted it. An entry with both or neither of `route` and `href` throws at registration.

## 2.31.0

### Minor Changes

- 22956d1: feat(display): the marker for an empty value is configurable. `new Kernel({ display: { emptyPlaceholder: '—' } })` sets it for detail pages and for the formatters in `@quazardous/qdadm/utils`, and a field's `emptyText` overrides it. `setEmptyPlaceholder` / `getEmptyPlaceholder` are exported from `/utils`. The default stays `'-'`.
- e11febc: feat(live): an entity's live policy can differ per screen and per change kind. `live.refresh` accepts `{ list, show }`, each rule being `'mounted'`, `false` or the kinds that trigger a reload (`['created', 'deleted']`). A list can stop reloading on every update while detail pages keep following their record. An event a screen ignores neither reloads nor flashes the badge. The scalar form is unchanged.

## 2.30.0

### Minor Changes

- 7fdf765: feat(live): an entity decides whether a live reload of a detail page is worth a notification entry, and what it says. `live.describeUpdate(before, after)` returns `null` for no entry (the badge still flashes) or the entry to add. Without it, the generic "… updated elsewhere" entry stays.

### Patch Changes

- 36fca9e: fix(notifications): the panel's toolbar no longer covers the first entry's dismiss button. The mark-read, clear and close buttons now sit on their own row above the list, so the panel shows one close cross, not two overlapping ones.

## 2.29.0

### Minor Changes

- 897c712: The notification badge flashes the moment a live update reaches the record on screen (#2679).
  - `useNotifications().flash()` and `isFlashing`: a short halo on the sidebar logo. Never delayed, unlike the activity ring's 400 ms; a flash already running absorbs further calls, so a burst flashes once. `prefers-reduced-motion` gets a static highlight.
  - A detail page flashes it itself when its record is updated elsewhere — at the event, before the reload is coalesced or loaded. No app code.
  - `useLiveEntity` takes `onEvent`, called at once for every event about the screen, before coalescing.
  - `tools/visual-capture/live-reload.mjs` records what moves on a page during a live reload (transitions, animations, focus, DOM changes, what paints in a region), from headless Chromium — see docs/testing.md.

## 2.28.0

### Minor Changes

- 2c4c4ca: The notification badge keeps a trace of what happened, and shows what is in progress (#2677).

  **Toasts are recorded.** With `notifications.enabled`, every toast still pops up exactly as before, and is also kept in the history. It never was: `NotificationModule` swapped its listener inside the `_app:toasts` zone, which nothing renders, so the panel only ever showed what a module added by hand. The dead swap is removed.

  **Keep levels** decide how long an entry stays: `none` (not recorded), `short` (5 minutes, read or not — default for `success` and `info`), `long` (until cleared — default for `warn` and `error`). Set one per toast (`orchestrator.toast.success(summary, detail, { keep })`) or per app (`notifications.keep`, `notifications.shortKeepMs`).

  **The badge** shows the unread count, and a ring while tracked work lasts longer than 400 ms. qdadm tracks its detail, form and list page loads; apps track their own work with `useNotifications().track(promise)`.

  **Entries can lead somewhere** with `to` (a vue-router location), on toasts and on `addNotification`.

  `keep` and `to` are accepted by `orchestrator.toast.*` options and by `useSignalToast` (last argument, and `add`). `useSignalToast`'s `forceToast` is deprecated and does nothing: toasts always pop up.

  **Changes made elsewhere leave a line:** a detail page reloaded by a live update adds one short entry linked to the record, without a pop-up. Lists add nothing.

  **The detail page refresh bar is gone** — on short reloads it read as a CSS glitch. A reloading record keeps `aria-busy`, and the badge shows the activity.

  `addNotification` now takes `{ severity, summary, detail?, emitter?, keep?, to? }` and returns `''` when the entry is not recorded. New doc: `docs/notifications.md`.

## 2.27.0

### Minor Changes

- 727edfb: A detail page can subscribe to its record on the stream: `sse.subscriptions` (#2664).

  For backends that send a record's changes only to the tabs that asked for it.

  ```js
  sse: { url: '/api/events', entities: ['offers'], subscriptions: { url: '/api/events/subscriptions' } }
  ```

  - A page on `useEntityItemShowPage` sends `POST {session, entity, id}` when it shows a record, renews at half of the returned `expires_in`, and sends `DELETE` with the same body when it leaves or shows another record. Lists do not subscribe, nor do entities with `live.refresh: false`.
  - `session` is a per-tab id qdadm keeps in `sessionStorage` and appends to the stream URL (`sessionParam`, default `session`), so the stream and the subscriptions name the same tab. Do not put your own session parameter in `sse.url`.
  - Calls go through the kernel's `apiClient`, with the app's own auth. A failure never breaks the page; debug mode logs the entity, the id and the status.

  Without `sse.subscriptions`, nothing changes.

### Patch Changes

- d477b6d: Overlapping reloads no longer put a past state on screen (#2666).
  - `useLiveEntity` called `reload` again for changes arriving after its coalesce window even while the previous reload was still in flight, so two requests for the same record could run at once. Changes arriving meanwhile now cause exactly one more reload once it settles.
  - `useEntityItemPage.load()` and the edit form's `load()` keep only their latest call: a superseded call writes no data, no error, and does not clear `loading`. On a detail page an older answer can no longer overwrite a newer one; on an edit form, moving quickly between records can no longer leave the previous record's data in the form.

## 2.26.1

### Patch Changes

- 72749e8: `position: sticky` works in page content again (#2534).

  `.main-content` declared `overflow-y: auto` in `AppLayout` and `BaseLayout`, but the window scrolls, not that box. It became the anchor of every sticky element below it — a box that never moves — so nothing stuck.
  - The shell is no longer a scroll container. It keeps `min-width: 0`, so a wide child cannot stretch the content column.
  - DataTables scroll horizontally in their own container (`.p-datatable-table-container`) at every width. The previous rule targeted PrimeVue 3's `.p-datatable-wrapper` on tablets only; on desktop, wide tables were contained only by the shell's overflow.

  Measured in Chromium with the shell's own chain (`.main-content` > show grid > media > sticky child), window scrolled 1200 px: the sticky child moved from 56 px to −1144 px before, and settles at its `top: 1rem` after. A 3000 px-wide child no longer stretches the column nor scrolls the page sideways when it sits in a scrolling container.

## 2.26.0

### Minor Changes

- 3cfe2b2: An edit form reads the record itself, never a row from the list cache (#2484).

  In symmetric mode — the default — a valid list cache answered `get()` with the **list row**. An edit form opened after its list had loaded was filled from that row, and when the list endpoint returned summaries, the missing fields showed empty and were saved back empty: a role lost its permissions in production.
  - `EntityManager.get(id, context, { listCache: false })` reads the item from storage.
  - The edit form loads with it, whatever the entity mode. Show pages still read the cache: they only display.
  - In debug mode, the form reports once in the console a field it edits that the loaded record does not carry, so an incomplete record endpoint shows up before a save.
  - The kernel provides `qdadmDebug` to composables.

  The roles docs note `asymmetric: true` for APIs whose roles list is a summary.

- dc99a98: A list page and its menu entry check `list`, not `read` (#2497).

  `read` and `list` are separate grants, but the entity route guard and the menu checked `canRead()` for every entity route. A role granted List without Read lost the menu entry and was refused the list; a role granted Read without List was shown a list it was not allowed to list.
  - `ctx.crud()` routes declare the action they perform: `meta.entityAction` is `list` on the list route and `read` on the show route.
  - The route guard and the menu check that action — `canList()` for a list. Routes that declare none (custom pages, create, edit) keep checking `canRead()`.
  - A custom route can opt in with `meta: { entityAction: 'list' }`.

  **Check your managers:** a manager that overrides `canRead()` to restrict access must override `canList()` too, or its list page now follows the plain `entity:<x>:list` grant. `RolesManager` and `UsersManager` do: their lists stay behind `adminPermission`.

  **Check your roles:** a role granted `entity:<x>:read` without `entity:<x>:list` no longer sees that entity's list page or its menu entry. Grant `list` where the list should stay visible.

## 2.25.0

### Minor Changes

- c699ccc: A detail page keeps its active tab when the record reloads (#2435).

  `ShowPage` replaced its content with a spinner on every load, so a reload — an action calling `show.reload()`, or a live update of the record — unmounted everything inside: `FieldGroups` came back on the first tab, and open panels, scroll and local state were lost with it.
  - `ShowPage` now shows the loading slot on the **first** load only. A reload of a record already on screen keeps it mounted, with a thin progress bar and `aria-busy`.
  - `FieldGroups` accepts `v-model:active` for `tabs` (a group name) and `accordion` (names), for an app that wants to own the active group. Without it, the component keeps the user's choice itself.

  Edit pages are unchanged: a form only reloads when the app asks for it.

## 2.24.0

### Minor Changes

- 71e8c55: A `security.grant` judge that loads its answers can hold the first navigation: `ready()` (#2412).

  Reloading an entity page with a backend-judged app landed on the home page with "Access Denied": the first navigation starts inside `createApp()`, before the judge's request can answer, and its cache miss fell through to an empty role matrix. The documented workaround — fetching before `createApp()` — could not work either: the judge's `install()` runs inside `createApp()`.

  ```js
  grant: {
    isGranted: (attribute) => answers.get(attribute),
    ready: () => loading, // the load in progress
  }
  ```

  The route guard now waits for `ready()` on entity routes before deciding. It still fails closed: a rejection, or no settling within `security.readyTimeoutMs` (10 s by default), denies the navigation with a console error naming the judge. Judges without `ready()` behave exactly as before, synchronously.

  The security docs replace the pre-warm example with one that works: load on `kernel:ready` and `auth:login`, and return that load from `ready()`.

### Patch Changes

- afaa862: `ROLE_ANONYMOUS` stays undeletable when `RolesManager` is given another `idField` (#2406).

  The protection read the role code from `name` only, so an app keeping roles behind its own API with `new RolesManager({ storage, idField: 'id' })` silently lost it: the UI offered to delete `ROLE_ANONYMOUS` like any other role. It now reads `name` and the `idField` value.

  The security docs now describe `RolesManager` as what it is — the `roles` system entity — including how to keep it on your own storage, and why `system` is set by the framework's managers, not by apps.

## 2.23.0

### Minor Changes

- 2cf6382: `explainGrant(checker, attribute, subject?)` says why a permission is granted or denied (#2363).

  It takes `SecurityChecker.isGranted`'s own path and says what it found, without granting anything:
  - the app's `security.grant` function, when it answers;
  - the role hierarchy, for a `ROLE_*` attribute;
  - the nearest role whose grant covers the key, its exact key before a wildcard;
  - the user's own permissions;
  - otherwise, the roles that were looked at.

  It is exported from `@quazardous/qdadm/security`. In debug mode, `window.__qdadm.security.explain(key)` calls it with the kernel's checker.

- 7f91335: `OAuthCodeAdapter` signs in with any OAuth 2 / OIDC provider: Keycloak, Auth0, Okta, Entra ID (#2264).

  It is the authorization code + PKCE flow `GoogleOAuthAdapter` already had, without Google in it:
  - `authorizeEndpoint` is required: the provider's authorization URL;
  - `authorizeParams` adds provider parameters (`audience`, `kc_idp_hint`, `prompt`…), and refuses the ones the flow sets itself;
  - the default redirect is `/auth/callback`.

  Your backend still redeems the code, with the same `{ code, codeVerifier, redirectUri }` → `{ token, user }` contract. `GoogleOAuthAdapter` now extends it and behaves as before; it accepts `authorizeParams` too.

  New guide: docs/auth-oidc.md, with the backend steps and Keycloak and Auth0 settings.

- eecb12b: The page on screen says what it is doing, for the debug tools and the MCP (#2363).
  - `useListPage`, `useEntityItemFormPage` and `useEntityItemShowPage` register their state while their page lives, as counts and names only, never row contents:
    - list: rows shown, total, page, page size, sort, search, active filters, selection;
    - form: mode, dirty fields, errors, saving;
    - show: loaded, loading, error.
  - In debug mode, `window.__qdadm.pageState.current()` returns the innermost page's state. A list inside a show page answers first, and the show page answers again once the list is gone.

- 89d4c59: Each block of a `Zone` renders inside a marker, `<div data-zone-block="<id>" style="display: contents">` (#2363).

  The marker adds no box, so the layout is unchanged. It lets the debug tools and the MCP's `page_snapshot` tell which block rendered what, including blocks with several root elements. A CSS child selector aimed at a block's root, like `.qdadm-zone > .my-block`, now goes through the marker: `.qdadm-zone > [data-zone-block] > .my-block`.

## 2.22.1

### Patch Changes

- fac6dde: Cancel on a dirty form opens one "Unsaved Changes" dialog, not two (#2267).

  `AppLayout` and `BaseLayout` render the guard dialog a form registers, and `FormPage` rendered its own from the same `guardDialog` prop, so both opened at once. `FormPage` now renders it only when no qdadm layout above it does; an app with its own layout keeps FormPage's dialog.

## 2.22.0

### Minor Changes

- 73dc5fd: Form labels name their field (#2268).
  - **`FormField`'s label now points at the control inside it.** Clicking the label focuses the field, and screen readers and agents read the field by its label (`textbox "Title"`, `combobox "Genre"`).
  - **The ids are unique per field instance,** so two forms on one page do not collide.
  - **`FormInput` binds the id with each PrimeVue control's own prop.** A widget put directly in the slot takes it after render, or keeps its own id and the label follows. The slot also receives `inputId` and `labelId`.

- 4002c6a: A `number` field can hold decimals (#2316). Its form input accepted whole numbers only, so typing `12.5` saved `125` without any error.
  - `fractionDigits: 2` (always two decimals) or `fractionDigits: { min: 0, max: 2 }` sets how many digits the input accepts after the decimal point.
  - `min`, `max` and `step` bound the input and set its increment.
  - A field without these options renders as before, and a stored value that already has decimals still shows them.

- 557fc86: The debug bar gets an **MCP** tab (#2231), after i18n, where the app installed `@quazardous/qdadm-mcp/connector`. No connector, no tab.

  It shows how this browser tab reaches the relay:
  - **Dev page:** connected, with its instance id and the relay; or offline and retrying.
  - **Other pages:** **Pair**, then the code to give the agent, then **Unpair**. It also says when no relay answered, or when the browser holds the connection back: on a public https origin, Chrome waits for the user to allow local network access.

  The tab's **instance id** sits at the top of the panel: click it to copy it, and give it to your agent when several tabs are open. Three sub-tabs sit under it:
  - **Status**: the connection;
  - **Chat**: with the agent, badged while its messages are unread;
  - **History**: every MCP request the tab served, with tool, detail, success or error, and duration. Its badge lights while a code waits or on an error.

  `RelayCollector` and `RelayPanel` are exported from qddebug. The collector redacts the code from `snapshot()` and its actions: the debug bridge is readable over HTTP and MCP, and a code must reach the agent through a human. `debugBar({ relayCollector: false })` hides the tab.

- b7e072a: `import '@quazardous/qdadm/styles'` now loads a stylesheet compiled at publish time, so an app no longer needs sass (#2260). The import is the same, and so is the result.
  - The raw SCSS stays available as `@quazardous/qdadm/styles/scss`, for whoever compiles it with their own settings. `@quazardous/qdadm/styles/variables` is unchanged, and both still need sass.
  - Theming is unaffected: qdadm's colours are CSS custom properties, set at runtime.

- d613838: `RoleGrantsEditor`: a role's composition, made readable (#2313).
  - **What it shows:** the roles a role inherits, an entity × action matrix of the registry's entity grants, and the named grants grouped by namespace.
  - **Every checked grant says where it comes from:** the role's own key, one of its wildcards (`via entity:*:read`), or an inherited role (`via ROLE_USER`). Inherited and covered grants are greyed and can't be unchecked there.
  - **`v-model`** is `{ inherits, permissions }`, the role's own composition only. Keys the registry does not know are kept and listed.
  - **It judges nothing.** The roles to inherit from and what they bring (`inherited: [{ permission, via }]`) come from the app. qdadm's roles provider computes them with the new `inheritedGrants()`; an app whose server judges sends them.
  - **`SecurityModule`'s role form** now uses it, instead of the role-name autocomplete and the raw-key `PermissionEditor`. `PermissionEditor` is still there for raw keys.
  - **New from `@quazardous/qdadm/security`:** `composeGrants`, `inheritedGrants`, `originOf`, `setGrant` and their types.
  - **Wording:** new `core.roles.*` keys in the en and fr defaults.

- 557fc86: The vite debug bridge keeps a tab's session id across reloads (#2231).

  The id now lives in `sessionStorage`, so an agent targeting `?session=<id>` keeps its target through F5. A tab that says bye stays known for `reloadGraceMs` (default 30 s): a request sent to it meanwhile fails at once with "reloading — retry" instead of waiting out its timeout. `latest` prefers a connected tab over one still reloading, and `/__qdadm/sessions` entries carry `connected`.

- 9d94fd4: `useSecurity()`: ask for a permission from a component (#2242).

  `const { isGranted } = useSecurity()` returns the same verdict as the entity managers — the app's `security.grant` judge first, then the role matrix — for a permission or a `ROLE_*`, optionally about a subject.
  - **No cache:** the remount on `security:changed`, login and logout is what makes a `v-if="isGranted('…')"` show new answers.
  - **No security configured:** it grants, like the managers.

  See docs/security.md, "In a component: `useSecurity()`".

### Patch Changes

- fd12d50: qdadm's default translations now include `breadcrumb.view` / `breadcrumb.edit` (en: View / Edit, fr: Voir / Modifier), the labels of the breadcrumb's View↔Edit toggle (#2270). Every app with `breadcrumbModeToggle` used to report both keys as missing on item pages, and a French UI showed the English fallbacks. An app that defines these keys itself keeps its own translation.
- e606b89: A lazy page whose chunk fails to load no longer leaves a blank screen (#2295). This typically happens in a tab left open across a deploy: the old build asks for chunks that no longer exist.
  - qdadm reloads the page once, at the page the user was going to, which loads the new build.
  - If that page fails again, it does not reload a second time. It shows an error toast that stays until dismissed: "A new version is available — This page could not be loaded. Reload the page to get the new version."
  - The guard is a sessionStorage flag, cleared by the next navigation that succeeds. Without sessionStorage, it only shows the toast.
  - Vite's `vite:preloadError` is handled the same way. Other navigation errors are left alone.

- 0792db3: Escape closes the delete confirmations (#2269).

  The list row delete, the bulk delete, and the delete of the form and show pages now close on Escape. Nothing is deleted: Escape hides the dialog without accepting. PrimeVue's ConfirmDialog closes on Escape only when the confirmation asks for it, and none of qdadm's did.

- 750d244: A native checkbox, radio, range or colour input inside a `FormField` keeps its own size (#2319). qdadm's form styles forced every `input` in a `.form-field` to `width: 100% !important`, so a native checkbox was stretched across the whole row. A checkbox or radio placed directly in the field is no longer stretched by its flex column either. Text-like inputs and PrimeVue's own controls still take the full width; PrimeVue's Checkbox, RadioButton and ToggleSwitch look as before.
- b471072: An app without `qdadmVitePlugin()` in its vite config now says so (#2259). Until now it died at boot on PrimeVue's `No PrimeVue Toast provided!`, which never named qdadm.
  - In dev, the kernel logs one error, before installing PrimeVue, naming the plugin and how to add it.
  - The toast listeners add the same hint to PrimeVue's error.
  - The plugin defines `__QDADM_VITE_PLUGIN__` for the check.

- b8ca627: A first visit no longer lands on `/login?session_lost=1` (#2292).

  The auth guard added `session_lost=1` to every redirect to login. It now adds it only when a session this tab had is gone, the same case that emits `auth:session-lost`. A first visit goes to `/login`, so an app can read the flag to tell a returning user their session expired.

- a25a3bb: ShowPage with a `#media` slot: the fields column no longer grows to its longest unbreakable content (a URL, a `<pre>`) and pushes the card past its container. Both grid tracks — desktop and below 768px — are `minmax(0, 1fr)`, so such content scrolls or wraps inside the column.
- Updated dependencies [d031db8]
- Updated dependencies [ffe9cd0]
- Updated dependencies [8324553]
- Updated dependencies [61ca221]
- Updated dependencies [557fc86]
  - @quazardous/qddebug@1.3.0

## 2.21.0

### Minor Changes

- d1a2251: Let the application provide the permission judgement (#2225).
  - `security.grant: { isGranted(attribute, subject, user), install?(ctx) }` is consulted before the role matrix, for roles and permissions alike. `true`/`false` is the verdict; anything else falls through to `role_hierarchy`/`role_permissions`, which stay the default. A judge that throws denies. A `grant` without `isGranted` fails at boot instead of being skipped.
  - `install(ctx)` — for both `security.grant` and a `rolesProvider` — now receives `permissionRegistry`, so the app can pre-warm every registered key in one request. Read `getKeys()` at fetch time: modules register their entities after `install` runs.
  - New signal `security:changed` (`SIGNALS.SECURITY_CHANGED`): emit it when your answers change and the app remounts, as on `auth:login`. Emit only on an actual change — a remount discards unsaved form state.
  - The debug bar's auth panel shows the delegated verdicts for every registered permission.

  See docs/security.md, "Delegating the judgement to your backend".

### Patch Changes

- 65a0c01: Two things the docs never said, both found by a consumer hitting them

  **`auth:login` is emitted by `LoginPage`, and by nothing else.** It describes a
  screen, not a change of authentication state — and several things wait on it:
  the `auth:ready` deferred, the expired-session guard re-arming, role loading in
  a `PersistableRolesProvider`, and the live-entity stream. An app that replaced
  the login screen gets none of them, and none of them fails loudly. `security.md`
  now says so, with the one line that fixes it.

  **`live-entities.md` never said when the stream connects.** It does now, as a
  table of the three ways into a session — a valid session at boot connects
  directly, a `LoginPage` login connects via the signal, and **your own login
  screen connects nothing** unless it emits `auth:login` itself. The third row is
  the one that bites: pushed updates simply do not arrive for that session, with
  no error anywhere.

  **And `isAuthenticated()` is synchronous**, which `security.md` now spells out
  along with what follows from it: an app whose session lives in a refreshable
  token must revalidate _before_ mounting, or the route guard runs against a
  session not yet restored and drops the user on `/login?session_lost=1` holding a
  perfectly valid credential.

  No code changed. Every claim in both pages was checked against the source rather
  than remembered — a document cannot go red on its own, so it has to be held
  against something that can.

## 2.20.0

### Minor Changes

- c76b488: Route state: five media to choose from, and three levels to choose at

  The seam had one persister. It now has the set, and somewhere to declare it
  other than on every list.

  ```js
  new Kernel({ routeState: 'url' }) // the app-wide floor
  ctx.entity('audit_rows', { routeState: 'local_storage' }) // every screen showing it
  useListPage({ entity: 'offers', routeState: 'none' }) // this screen only
  ```

  Most specific wins: **the list → the entity → the kernel → the URL.** Each
  level exists because somebody has to be able to say it there — a screen's
  medium is a screen's decision, an entity's is a modelling one, and an app-wide
  floor belongs in the bootstrap.

  | Slug              | Medium               | Reach for it when                                |
  | ----------------- | -------------------- | ------------------------------------------------ |
  | `url`             | query string         | the state is worth sending someone — the default |
  | `local_storage`   | `localStorage`       | worth keeping, not worth linking                 |
  | `session_storage` | `sessionStorage`     | worth keeping until the tab closes               |
  | `cookie`          | one cookie per scope | the **server** needs to read it                  |
  | `memory`          | a shared map         | survives navigation, not a reload                |
  | `none`            | nowhere              | this screen forgets, and says so                 |

  Each medium keeps the same contract and differs only where the medium really
  does:
  - **The cookie stores one blob per scope**, not one entry per key, because
    every cookie rides on every request to your origin — eight filters must not
    become eight cookies on every image the page loads. It is also the only one
    worth reaching for when the _server_ reads the state; otherwise it is wire
    cost for nothing.
  - **Memory outlives the persister that wrote it.** A list rebuilds its
    persister on mount, so state held on the instance would die on exactly the
    navigation this is meant to survive.
  - **Web storage that throws does not take the screen down.** Private browsing,
    blocked site data and a full quota all raise rather than return null; qdadm
    warns once, naming the medium, and the list keeps working. Announced, so not
    the silent no-op [ADR 0011](docs/adr/0011-no-silent-no-ops.md) forbids.
  - **`none` is reached only by name.** Nothing falls back to it and an unknown
    slug still throws — it does nothing because somebody wrote it down.

  **Values keep their type outside the URL.** A query string coerces, because
  people read it: `?level=42` returns the number 42. The other media store JSON,
  so a filter holding the _string_ `'42'` stays a string there. It matters to
  code comparing with `===`.

  Key naming is overridable per medium, since the right scheme differs by
  medium: dots in a query string, colons in web storage, and underscores in a
  cookie — where a name is an RFC 6265 token that may contain neither.

  New doc: [route-state.md](docs/route-state.md).

- 911f150: The default is composed: the page in the link, the row count out of it

  Lot C. The seam's signature was chosen so composition would be expressible
  without changing it, and qdadm's own default turned out to be the case that
  needed it.

  Filters, search and the page belong in a link — that is the whole argument for
  the URL being the default. **Rows-per-page does not.** It is a comfort setting
  somebody picked once, and a link carrying it would impose the sender's row
  count on whoever opens it. So the default routes by key:

  ```js
  new CompositePersister({
    fallback: new UrlPersister({ router, route }),
    keys: { pageSize: { persister: new CookiePersister(), scope: 'app' } },
  })
  ```

  Which is what qdadm was already doing, by accident of where the code happened
  to live. It is now a decision you can read, override, or copy.

  **Your saved row count survives.** It moves from a bare `qdadm_pageSize`
  cookie to a `qdadm_app` blob; the old cookie is read when the new store has
  nothing, and retired on the first change. Verified in a browser both ways —
  upgrade with only the legacy cookie present, and a reload after a change.

  ⚠️ **`routeState: 'url'` is not "the default, stated out loud".** It is a pure
  URL persister, so the row count joins the query string. Say `'default'` if you
  meant the default.

  Composing your own works the same way — route any key to any persister, and
  pin it to a fixed `scope` when it is one setting across the app rather than one
  per screen. Two behaviours worth knowing:
  - **A routed key wins over the fallback.** A stale `?pageSize=50` somebody
    left in a URL does not beat the cookie that owns the setting.
  - **Clearing a list leaves pinned keys alone.** "Clear this list's filters" is
    not a request to reset an app-wide row count — otherwise one list's clear
    button would change every other list's.

  An invalid stored size falls back to the default rather than being honoured:
  the value arrives from a cookie or query string anyone can edit, and a row
  count the paginator cannot offer would leave its dropdown blank.

- 36c7bec: A seam for route-state persistence: `RouteStatePersister`

  Where a route remembers what it is showing is now one interface with one rule,
  instead of five unrelated sites that never met: filters in `sessionStorage`
  AND the URL, sort in `sessionStorage` only, page size in a year-long global
  cookie, the current page nowhere at all until recently. Each was invented
  where it happened to be needed.

  The list is one **consumer** of routing state, not the subject — a detail
  page's active tab and a dashboard's date range are the same problem, and would
  each invent their own answer without this.

  ```js
  import { UrlPersister, resolveRouteStatePersister } from '@quazardous/qdadm'
  ```

  A handler is a **slug or an instance**, the same convention `storage` already
  follows, so consumers meet one shape rather than two. An unknown slug
  **throws** rather than quietly falling back to the URL — a persistence choice
  that silently does something else is the failure
  [ADR 0011](docs/adr/0011-no-silent-no-ops.md) forbids, and the one this seam
  exists to clean up after.

  `UrlPersister` is the default medium, because it is the only one where "what I
  am looking at" is also "what I can send you". It goes through the router the
  app already has, with `replace`, and touches no route declaration. **Keys are
  namespaced by scope** (`offers.page=2`), which is what will let two lists share
  a route — the collision `page-compositions.md` currently tells people to avoid
  by switching persistence off entirely.

  **Nothing consumes it yet.** `useListPage` keeps its current behaviour
  unchanged; wiring it up is the next step, deliberately separate so that the
  seam can be judged before anything moves onto it.

  Chrome preferences stay out by design: a collapsed sidebar belongs to the
  person, not the route — sending someone a link must not fold their menu.

- 4a96272: `useListPage` remembers its state through the seam — and its URL keys are now scoped

  The list stops writing the query string by hand and goes through
  `RouteStatePersister`. The default is still the URL and still `replace`, so
  paging is still not a history step of its own.

  **What you will see change: the keys carry the entity.** A list of offers
  writes `?offers.page=2&offers.search=nginx`, not `?page=2&search=nginx`. That
  is the point — it is what lets two lists live on one route without fighting
  over a single `page` parameter, the collision `page-compositions.md` used to
  tell people to dodge by turning persistence off.

  **Links written before this keep working.** An unprefixed `?page=2` is still
  read when the scope has nothing of its own, so bookmarks and links pasted into
  tickets land where their sender was. The first write retires the flat key
  rather than leaving two — and so does clearing the filters, which previously
  would have left the address claiming a page the list was no longer showing.

  **How to tell whether this reaches your code at all**, in one sweep — a
  consumer who never reads the address bar for list state is entirely unaffected,
  and most are:

  ```
  route.query / $route.query      any read of `page`, `search` or a filter name?
  location.search / location.href same
  searchParams                    same — ignore the ones BUILDING an API request
  ```

  Hits on a list key mean an assertion or a feature of yours expects the flat
  shape and will now read `null`; no hits mean nothing to do. Worth two minutes
  before upgrading rather than finding out from a test that looks like a
  regression — a check for `page` returning `null` is indistinguishable from the
  fix having failed. Read both forms if you need to straddle the versions:
  `q.get('offers.page') ?? q.get('page')`.

  (That sweep is BookShepherd's, from qdadm#2154, generalised here with thanks.)

  Choose the medium per list:

  ```js
  useListPage({ entity: 'offers', routeState: 'url' }) // slug…
  useListPage({ entity: 'offers', routeState: myPersister }) // …or instance
  ```

  `syncUrlParams` keeps the meaning it always had, which is narrower than its
  name suggests: it governs **writing**. It has never stopped a query string
  being read, and a hand-typed deep link still restores the list. Setting
  `routeState` is a deliberate choice of medium, so it answers that flag rather
  than obeying it.

  A filter named `page` or `search` still warns. The scope separates this list
  from _other_ lists, not from qdadm's own keys, so within one list the
  collision is real and the warning still names what wins.

- 7d45b6c: Route-state keys go through an overridable locator

  Hard-coding `offers.page` inside `UrlPersister` would make the naming scheme a
  property of qdadm rather than of the app. `RouteStateKeyLocator` — `encode`,
  `decode`, `looksScoped` — moves that decision out, **one per persister type**,
  because the right scheme differs by medium: dots read well in a query string,
  colons are the convention in web storage.

  ```js
  new UrlPersister({ router, route, keyLocator: myScheme })
  ```

  `decode` returns null for a key belonging to somebody else. That is what lets
  a persister pick its own entries out of a medium it shares with everything
  else, and it is the whole reason scopes exist.

  **Old flat links keep working.** qdadm wrote `?page=2` unprefixed before this
  seam, and those links are in bookmarks and pasted into tickets. `UrlPersister`
  reads unprefixed keys when its scope has none of its own, so such a link still
  lands on the right page instead of silently showing page 1. Writes are always
  prefixed, so a link refreshes itself the first time anyone touches the list,
  and the legacy key is retired then rather than left to shadow its replacement.

  The fallback reads only keys **nobody** has scoped: `jobs.page` belongs to the
  jobs list, and handing it to another one would be worse than ignoring it. Set
  `readFlatFallback: false` to drop the compatibility now; it goes away on its
  own in a later version.

  Still consumed by nothing — `useListPage` is unchanged.

- ffc1579: The sort joins the seam — and stays exactly where it was

  The last of the five persistence sites moves behind `RouteStatePersister`.
  Nothing you can observe changes, and that is the decision, not an accident.

  Moving the sort to the URL was the tempting option: a list link would finally
  carry its ordering. It would also mean the sort no longer survives opening a
  clean `/offers`, which it always has — a gain nobody asked for against a loss
  every existing user would feel. So the default composition routes `sort` back
  to `sessionStorage`, per list, and the seam is worth having without buying it
  with that trade.

  What actually changed is the key: `qdadm_sort_offers` becomes
  `qdadm:offers:sort`. **A sort saved before the upgrade is still read** when
  the seam has nothing, and retired once carried over — the same migration
  rows-per-page got.

  The direction is stored only when there is a field to apply it to. An order on
  its own is not partial state, it is meaningless state, and it used to leave a
  `sortOrder` sitting in every unsorted list's namespace.

  `persistSort: false` still turns it all off.

  With this the table in `crud.md` finally describes a design rather than an
  accumulation: filters, search and page in the query string; rows-per-page in
  an app-wide cookie; sort in the session. One interface, three media, each
  chosen for a stated reason.

### Patch Changes

- a62e15c: A search term that looks like a number survives the round trip

  Found while a consumer was wiring their search box: their offers list is
  searched by **reference number**, and that turns out to be the case the URL
  round trip destroyed.

  Three parts, each silently dropping the term further along:

  **The persister coerced too eagerly.** `?level=42` coming back as the number
  42 is right — a query string is meant to be read by people. `'007'` coming
  back as 7 is not, and neither is a 19-digit id coming back as a float. The
  coercion now happens **only when it round-trips exactly**: if the number
  cannot be written back as the same text, the text was never a number. Order
  ids, invoices, phone numbers and reference prefixes all live in that gap.

  **`restoreFilters` required a string.** A term that _did_ survive the numeric
  round trip came back as a number and the guard dropped it, so the box
  reopened empty and the list unfiltered — a shared link showed the recipient
  something other than what the sender searched for.

  **`searchItems` ignored anything but a string**, returning the whole list
  untouched. So even a term that reached a storage as a number filtered nothing,
  without a word. Numbers now search; objects and booleans are still ignored,
  because there is no sensible text for them.

  ⚠️ **Behaviour change worth knowing:** a query parameter whose text cannot be
  reproduced from its number now stays a **string** where it used to become a
  lossy number. `?ref=007` gives `'007'`, not `7`. If you were relying on that
  coercion, you were relying on losing information — but check any `===`
  comparison against a number.

- 54d49ae: The search box actually searches

  Reported against the demo's todos list; it was every list with a search box
  over three of the five built-in storages.

  `search` has been part of `ListParams` since the beginning. **Three storages
  never read it.** `ApiStorage` dropped it before building the request,
  `MemoryStorage` and `SdkStorage` dropped it before filtering. A user typed, the
  list rebuilt its query, the term vanished, the rows came back unfiltered — and
  nothing anywhere said why. `LocalStorage` and `MockApiStorage` had always
  worked, which is what kept it hidden.

  The helper they all needed, `searchItems`, had existed since #1192. Two
  storages called it. This was not a missing capability; it was a missing call,
  in the places nobody checked.

  **`ApiStorage` now sends the term**, under whatever name your backend uses:

  ```js
  new ApiStorage({ endpoint: '/posts', paramMapping: { search: 'q' } })
  ```

  ⚠️ **Map it, or your backend gets a `search` parameter it has never heard
  of** — and an API that ignores an unknown parameter answers with everything,
  so the list looks exactly as broken as before. This is the one case where the
  fix can still leave you with the same symptom, so it is worth checking.

  `searchFields` deliberately stays on the front: it says which fields qdadm
  should look at when filtering a cached page locally, and a backend that
  searches knows its own columns. Shipping an array parameter nobody asked for
  would be a new surprise in place of the old one.

  `SdkStorage` both sends the term and applies it locally when
  `clientSidePagination` is on — otherwise an SDK that ignored it would hand
  back the whole collection and that branch would paginate it as though it had
  been searched.

- 40a7181: A filter type qdadm cannot render now says so — at compile time and at runtime

  Reported by a consumer who declared `type: 'text'` on two filters. `ListPage`
  is binary — an autocomplete, or a `Select` for everything else, unknown types
  included — so both rendered as dropdowns with no options, read **"No available
  options"**, and users concluded there was nothing to choose. They had never
  filtered anything since the day they were written.

  Two holes, and the second is larger than the report:

  **Nothing warned.** `addFilter` now does, naming the filter, the type, and
  what will happen _instead_ — because three screens later there is only an
  empty control and no way back to the declaration that caused it.

  **Nothing failed to compile either, and not just for `type`.** `addFilter`
  took `Omit<FilterConfig, 'name'>`; `FilterConfig` carries an index signature,
  so `keyof` includes `string`, `Exclude<string, 'name'>` is still `string`, and
  the `Omit` collapsed to a bare `{ [x: string]: unknown }` — **erasing every
  declared property**. No filter option was type-checked at all: not `type`, not
  `optionLabel`, not a misspelled `local_filter`.

  Fixed by splitting the interface — `FilterOptions` declares the properties,
  `FilterConfig extends FilterOptions` adds `name` — so nothing needs `Omit` and
  the index signature stops eating the declarations. Apps can still stash their
  own keys.

  **`FILTER_TYPES` is exported as a value**, so a guard on your side can read the
  list rather than copy it; a copy goes stale the day a type is added and starts
  rejecting correct code.

  Also new: `tsconfig.typetest.json`, because the type-level test that asserts
  all this sat under `tests/` and the type-check config included `src/**` only —
  so its `@ts-expect-error` directives were never read and it would have passed
  with the bug back in place. It is now in front of the checker and verified to
  go red when the collapse returns.

- 06565d3: The paginator shows the page the list is actually on

  #2113 put the page number in the URL and it worked — coming back from a
  detail view re-requested page 2, and page 2's rows appeared. **The paginator
  still highlighted 1.** The screen said "page 1" over page 2's rows, and the
  next click paged from the wrong place.

  In lazy mode the table renders exactly the rows it is handed and cannot infer
  which page they are; `first` — the row offset — is the only thing that tells
  it, and qdadm never passed one. Clicking through worked because the click
  moves the table's own internal offset. Nothing else could move it, so every
  restored page landed under a paginator stuck on 1.

  `ListPage` now takes a `first` prop and `useListPage` supplies it. **If you
  render your own table** from `list.props`, bind `:first` — a lazy table
  without it cannot position its paginator.

  The tests drive a real PrimeVue paginator and assert which page button is
  marked current, rather than checking `first === (page - 1) * pageSize`. That
  arithmetic is the thing under test; asserting it against itself is how the
  original defect got shipped — the rows were verified and the paginator was
  never looked at.

## 2.19.0

### Minor Changes

- c5765df: A misspelled config key now says so, starting where it costs most

  `sse` was the only configuration whose keys were checked. Every other one
  accepted anything in silence — including the top level, where the cost is
  highest: a misspelled key there does not degrade a feature, it removes a whole
  **section** of configuration. `securty:` means no security config at all, so
  every check falls through to its default and the app is open where its author
  believed it closed. TypeScript catches that; consumers whose module files are
  plain JavaScript get nothing.

  Unknown keys are now reported for `KernelOptions` and for `security`, in the
  shape #1898 established: the warning names what happens **instead**, because
  "ignored" reads as "no effect" rather than "falls back to something else".

  Suggestions got better in the process, and `sse` inherits it: the old matcher
  only caught case differences and prefixes, so `securty` suggested nothing at
  all. It now tolerates a missing, inserted, substituted or transposed letter.

  Deliberately **not** validated: `debugBar`, whose extra keys are forwarded to
  the DebugModule on purpose. A warning that cries wolf is worse than none, and
  this is not "validate everything" — see
  [ADR 0011](docs/adr/0011-no-silent-no-ops.md).

  The known-key list is compared against the `KernelOptions` interface by a
  test, so it cannot quietly fall behind and start warning about options that do
  work.

- 0bb730c: `./gen`'s runtime factory is renamed `createGeneratedManagers` — it collided with the root's own `createManagers`

  Two public entry points exported the same name for different functions. The
  root's `createManagers` takes `(config, context)` and returns a plain object;
  `./gen`'s took a single generated config and returned a `Map`. Whoever reached
  for the wrong import got no warning at all — the mistake surfaced at the first
  `.get()`, several frames from its cause.

  The documentation had absorbed the confusion too: `docs/gen.md` showed the
  ROOT's signature under the `./gen` import, and promised a `Record` where a
  `Map` comes back. Corrected.

  Nothing breaks: `createManagers` is still exported from `./gen` as a
  deprecated alias. New code should use `createGeneratedManagers`.

  This is the naming half of the problem only. `./gen` remains a source entry
  that Node cannot load on its own — splitting the build-time codegen from the
  runtime factory is a larger change with, so far, no one asking for it.

- b05d52c: One singularizer instead of two, and a navigation to a missing route now says so

  `crud()` NAMED routes with six hand-rolled lines while `EntityManager.routePrefix`
  LOOKED THEM UP through the vendored `pluralize`. Two engines, and they
  disagreed: `crud()` posted `people-show` while `useListPage` asked for
  `person-show`, so `router.hasRoute()` was false everywhere. No error at boot,
  nothing at all until someone clicked and the row simply did not open.

  They agreed on every regular plural — `books`, `categories`, `statuses`,
  `boxes`, `addresses` — which is precisely why it went unnoticed. `crud()` now
  uses the same engine as everything else.

  **Who this changes.** Only entities whose plural is irregular: `people`,
  `children`, `analyses`, `criteria`, `indices`, `men`, `feet`. For those, three
  derived values change, not one:

  | Derived from the entity name | Before        | After         |
  | ---------------------------- | ------------- | ------------- |
  | Route prefix                 | `people-show` | `person-show` |
  | Parent route param           | `peopleId`    | `personId`    |
  | Child foreign key            | `people_id`   | `person_id`   |

  The last one goes **on the wire** to your backend, so read it carefully if you
  have such an entity. An explicit `foreignKey`, `parentParam` or `routePrefix`
  still wins over the derived value, as before.

  An app with an irregular-plural entity cannot have been working without
  pinning something already — the two sides disagreed, so navigation was broken.
  If you pinned `routePrefix` on the EntityManager to match the old hand-rolled
  output, remove the pin or align both sides.

  **And the class of failure is no longer silent.** `goToShow`, `goToEdit` and
  `goToCreate` now warn, once per route name, when the name they are about to
  push does not exist — naming the name, the fact that nothing will happen, and
  the prefix they derived it from. The check sits at the moment of navigation
  rather than auditing prefixes upfront, because an entity that only ever
  appears as a child of another legitimately has no routes under its own prefix,
  and a warning nobody trusts is worse than none.

- ad6a6be: Five Kernel registries now exist the moment the Kernel does

  Seventeen public `Kernel` properties were `null` until `createApp()`, through
  a window nothing documented. Someone wired `kernel.signals` right after
  `new Kernel()`, got `null`, and `null?.emit?.()` swallowed it without a word.

  Five of them had no reason to wait — they depend on nothing but `options` and
  each other — and are now built in the constructor: `signals`, `hookRegistry`,
  `zoneRegistry`, `deferred`, `permissionRegistry`. Every creator is idempotent,
  so the calls still made during `createApp()` keep these instances rather than
  orphaning whatever was registered on them in between.

  **Their types drop `| null`.** That is the breaking part, and it is the point:
  the contract stops advertising a danger that no longer exists. Code written as
  `kernel.signals?.emit(...)` keeps working — optional chaining on a non-null
  value is merely redundant — but a consumer whose types said `SignalBus | null`
  and who branched on it will find that branch unreachable. `strictNullChecks`
  users may see narrowing they relied on disappear.

  Closing the window beats warning about it: this removes defensive code rather
  than adding any. `_setupSecurity` no longer rebuilds a registry that might be
  missing, and `_createDeferredRegistry` no longer reaches through `?.` for a
  bus that is always there.

  The properties that genuinely cannot exist before the app is mounted —
  `vueApp`, `router`, `moduleLoader`, `orchestrator` and the rest — are
  untouched. They are a different problem: the answer there is to refuse the
  read with a message naming the moment, not to fake a value.

- fef45ca: `vanilla-jsoneditor` is a real optional peer now — installing qdadm no longer drags in svelte

  Every consumer inherited three `npm audit` advisories they could not resolve,
  with **our package named** in their output, for a JSON editor most consoles
  never open. Measured on a clean install of the packed tarball: a consumer now
  gets no `vanilla-jsoneditor`, no `svelte`, and `npm audit` reports **0
  vulnerabilities**.

  Two declarations were wrong, in opposite directions:
  - `vanilla-jsoneditor` sat in `optionalDependencies`, which npm installs **by
    default** — "optional" there only means "do not fail the install if it
    cannot be fetched". Everyone got it.
  - It also had a `peerDependenciesMeta.optional` entry while not being a peer
    dependency at all, so the intent "optional peer" was written but never
    implemented.

  It is now an optional `peerDependency`, where that meta entry finally takes
  effect, matching the `/editors` subpath that was always opt-in.

  **BREAKING in practice.** An app that imports `@quazardous/qdadm/editors`
  without declaring `vanilla-jsoneditor` will fail to build after this upgrade.
  That is the correct behaviour — it was depending on something it never asked
  for — but it will not fail quietly:

  ```bash
  npm install -D vanilla-jsoneditor
  ```

  **The pin moves from `^0.23.0` to `^3.13.0`**, three majors on. That is what
  clears the advisories: 0.23 pulls svelte 4 and its six XSS notices, 3.13 pulls
  svelte 5 and is clean. The editor's own API changed with it —
  `new JSONEditor(...)` is deprecated in favour of `createJSONEditor(...)` — and
  qdadm's wrapper is migrated, so consumers using `VanillaJsonEditor` or
  `JsonStructuredField` see no difference. Consumers calling the library
  directly should read its 1.x/2.x/3.x notes.

  Also fixed while in there: `peerDependenciesMeta.sass-embedded.optional` was
  the **string** `"true"` rather than the boolean, so that optionality had never
  applied either.

- 343e387: `show` is a real layout now, instead of a name nothing could honour

  `crud({ show })` has always registered its detail route with
  `meta: { layout: 'show' }` — for a layout that existed nowhere. `LAYOUT_TYPES`
  knew four names and `show` was not among them; the Kernel built its layout map
  as a closed four-key literal, so a `layouts: { show }` an app passed was
  dropped without a word; and no name pattern could reach it either. The
  resolver returned `'show'`, found no component under that key, and fell back
  to `base` — gracefully, which is exactly what made it invisible. The only way
  to dress a detail page was to lie and declare it a form.

  `show` is now a layout like the others, reachable four ways: `meta.layout`, a
  `layouts: { show }` (or `ShowLayout`) on the kernel, a `*-show` route name, or
  a `*Show` component name. The last two matter more than they look: an app that
  declares its detail route by hand rather than through `crud({ show })` has no
  `meta.layout` to go on, and they are its only path.

  **Inert unless you ask for it.** With no `show` layout supplied, resolution
  reaches `'show'`, finds `null`, and falls back to `base` exactly as before. No
  existing page changes appearance. To use it, pass `layouts: { show }`.

### Patch Changes

- Updated dependencies [05a334c]
  - @quazardous/qdcore@1.2.0

## 2.18.0

### Minor Changes

- d2688d5: The debug bar can be switched off without a deploy, and can no longer take the app down

  **`?qddebug=off`** removes the bar for this browser and remembers it across
  reloads and redirects; `?qddebug=on` brings it back. It overrides even an
  explicit `enabled: true`. This is the piece a consumer most needed and did not
  have: when their bar took the admin down, the only way to stop it was to
  rebuild and redeploy.

  **An error boundary** now wraps whatever component `debugBar.component`
  provides. A bar that throws during render is dropped and the application keeps
  running, with the reason logged once. Until now the error propagated to the
  root and killed the app — a diagnostic tool failing precisely when someone
  needed it.

  The boundary catches thrown errors only; a runaway render loop throws nothing
  and is handled by the bar's own circuit breaker in `@quazardous/qddebug`, which
  ships in lockstep.

- a6ecd0a: List rows no longer wait behind filter dropdowns, and `filter:alter` moves ahead of them

  `onMounted` interleaved two different kinds of work. Settling **what the query
  asks for** — the filters, search and page restored from the URL, plus whatever
  the alter hooks add — and **fetching things**, which meant the filter options
  that populate dropdowns. The rows waited for both, though they depend only on
  the first. A list whose filters pull their options from related entities
  showed nothing until every one of those round trips had returned, for content
  nobody needs in order to read the table.

  The two are now separated. The query is settled first, the rows leave, and the
  dropdowns fill in on their own:

  ```
  restoreFilters()          // filters, search, page — from the URL
  await filter:alter        // whatever the hooks add
  await list:alter
  loadItems()               // the query is complete
  loadFilterOptions()       // not awaited
  ```

  **BREAKING for `filter:alter` hooks.** The hook used to run at the end of
  `loadFilterOptions()`, so it saw filters whose `options` were already
  populated. It now runs before that fetch, and sees them unpopulated. A hook
  that only adds, removes or reconfigures filters is unaffected; one that
  inspects or rewrites a filter's loaded `options` needs revisiting.

  `loadFilterOptions()` also fetches in parallel now rather than one filter at a
  time — three remote filters cost the slowest instead of the sum. Filters
  sharing one `optionsEntity` are still chained, so the second keeps reading the
  cache the first filled instead of racing it.

  Thanks to BookShepherd for the report, and for asking what `invokeListAlterHook`
  could change before proposing the reorder — that question is what showed the
  naive version was unsafe.

- 384d49c: The list's current page now lives in the URL

  It was the only piece of list state that survived nothing. Filters, search,
  sort and rows-per-page were all remembered; the page was not. So list → detail
  → back dropped the user on page 1 — on a large corpus that is not an
  inconvenience, it is losing your place — and a shared list link never showed
  what the sender was looking at.

  With `syncUrlParams` on (the default), the page is written to the URL once it
  leaves 1 and removed when it returns, so a pristine list still leaves a clean
  link. It is restored before the first request, not after, so there is no
  wasted round trip. Changing or clearing a filter resets it, since the results
  are renumbered.

  `page` and `search` are the URL sync's own keys. A filter named either now
  raises a one-off dev warning naming what happens instead: the list's own state
  wins and the filter will not survive a reload. The `search` collision has
  existed for as long as the URL sync has, silently — this is the first time it
  says anything.

  Two lists synchronising on one route will fight over `page`; an embedded list
  should set `syncUrlParams: false`, as `page-compositions.md` already advised
  for filters.

- 1fdf7c0: `ApiStorage` — the backend's pagination dialect is now configuration, not a subclass

  `paramMapping` reached the **filters only**. You could rename `status` to
  `state`, but not `page_size` to `limit`: `page`, `page_size`, `sort_by` and
  `sort_order` went onto the wire hard-coded. Any backend speaking another
  dialect — `_page`/`_limit`, `limit`/`offset` — had to override `list()` for
  that reason alone. Our own demo had done exactly that, fetching whole
  collections and slicing them client-side.

  `paramMapping` now covers the entire outgoing query:

  ```js
  new ApiStorage({
    endpoint: '/posts',
    paramMapping: { page: '_page', page_size: '_limit', sort_by: '_sort', sort_order: '_order' },
    responseTotalHeader: 'X-Total-Count',
  })
  ```

  New `responseTotalHeader` reads the total from a response **header**, for APIs
  that report it there rather than in the body (`responseTotalKey` still handles
  the body, and remains the fallback). A genuine `0` from the header is kept; the
  header must be CORS-exposed to be readable from a browser.

  Filters keep precedence over the pagination keys, exactly as before: a filter
  named `page` still wins.

  **Worth checking before you upgrade:** if you already pass a `paramMapping`
  whose keys happen to include `page`, `page_size`, `sort_by` or `sort_order`,
  those entries did nothing until now and will start renaming your pagination
  parameters.

### Patch Changes

- 1fdf7c0: Docs: `syncUrlParams` does not sync the sort, and the demo now paginates for real

  `docs/crud.md` described `syncUrlParams` as "Sync filters/sort with URL". The
  sort never reaches the URL — `onSort` writes to the session and nothing else.
  The line described an intention rather than the code, and a consumer who
  trusted it concluded the URL carried more state than it does.

  The documentation now states where each piece of list state actually lives
  (URL, session, or nowhere).

- Updated dependencies [d2688d5]
  - @quazardous/qddebug@1.2.0

## 2.17.4

### Patch Changes

- 749128f: `debugBar: { enabled: false }` now actually disables the debug bar

  The flag was inert in both halves of the path: the bar component was
  registered whatever `enabled` said, and passing `debugBar` at all forced
  `options.debug = true`, which `DebugModule.enabled()` reads as "turn on". A
  consumer who wrote `enabled: false` to switch the bar off shipped it to
  **production**; the only working workaround was to omit the key entirely.

  `enabled` is now effective in **both directions**, which cuts both ways: an app
  that passed `enabled: false` believing the key inert — including one that left
  it there to keep the bar visible, since it changed nothing — will now see the
  bar disappear. Both readings were possible precisely because the flag did
  nothing. Remove the key (or set `enabled: true`) to keep the bar.

  Disabling the bar no longer forces debug mode on, and an explicit
  `debug: true` alongside a disabled bar is left alone.

## 2.17.3

### Patch Changes

- b50c966: Expired sessions are detected whatever the transport, and handled once (#1905, from a consumer incident). `auth:expired` was emitted only by the kernel's axios interceptor, so an app using `SdkStorage` with its own fetch-based client never detected expiry at all — the screen kept requesting with a dead token and stacked one error toast per attempt. `EntityManager` now announces a 401 from any storage call, which covers `ApiStorage`, `MockApiStorage`, `SdkStorage` and custom adapters alike. The handler runs **once per session**: it logs out, emits `auth:logout` — which remounts the app — and redirects, so a page firing four requests that all 401 used to do that four times; the guard re-arms on the next `auth:login` and does not read your auth state, so emitting after clearing your own session still redirects. The axios interceptor no longer treats a **403** as an expired session: a 403 says the session is valid and this door is closed, and logging the user out sent them to sign in again for a permission they would not have afterwards — a loop, not an error; permission refusals stay `api:error`. Finally, `kernel.signals` is available from construction instead of `null` until `createApp()`, since wiring it right after `new Kernel()` is the natural place and `null?.emit?.()` fails silently.

## 2.17.2

### Patch Changes

- 2d8ebc6: The SSE stream now connects for a restored session, survives a second login, keeps the token out of the logs, and says when a config key is ignored (#1898, from a consumer's production incident). Four fixes that composed into one symptom — the stream only ever connected on a _fresh interactive login_, never on a reload nor after logging in again. `connectOnSignal` was a `once()` while `disconnectOnSignal` was an `on()`, so a second login reconnected nothing; it is now symmetric, and ignores the signal while already connected. A session restored from storage connects the stream at boot: `auth:login` is emitted by the login _page_, so a reload — which never renders it — left the stream dead. The bridge redacts the value of `tokenParam` before logging a URL, since that option exists precisely to carry a secret and any error reporter capturing logs would outlive the session with it. And an unrecognised `sse` key now warns in dev naming **what happens instead** — an unknown `getToken` means the durable session token goes into the stream URL, which is how the incident happened: "ignored" reads as "no effect", not as "falls back to a more sensitive secret".
- Updated dependencies [2d8ebc6]
  - @quazardous/qdcore@1.1.2

## 2.17.1

### Patch Changes

- 5c5c1e2: Fix: the built entry points exist after a plain `npm install`, not only after `npm pack`. Pointing `exports` at `dist/` (#1895) paired it with a `prepack` hook, which npm runs when packing or publishing — but not on install. A workspace link or a `file:` dependency therefore had no `dist/`, and any bundler resolving `@quazardous/qdadm/vite` or `@quazardous/qdadm-mcp` failed with "Failed to resolve entry for package". The hook is now `prepare`, which npm runs on install _and_ before pack and publish, so every consumption path gets the build.
- Updated dependencies [d1c5235]
  - @quazardous/qdcore@1.1.1

## 2.17.0

### Minor Changes

- 6762a83: Google sign-in facilitator, authorization-code + PKCE (#1775). `GoogleOAuthAdapter` builds the authorize URL with an S256 challenge, remembers where the user was heading, validates `state` on the way back, and hands the code to **your** backend — which redeems it with the client secret and issues its own session. qdadm never validates a Google credential in the browser: there is deliberately no code path from a provider response to a session without your backend, because decoding a JWT client-side proves nothing. The backend contract is an open HTTP shape (`POST` → `{ token, user }`), so `new GoogleOAuthAdapter({ clientId, exchangeUrl })` is enough and an app with a Python or Go backend writes no adapter code at all; override `exchange()` only for a non-standard endpoint. Ships with `OAuthCallbackPage` — register it on a **public** route, since the router sends unauthenticated visitors to the login page and the callback arrives before the session exists — and an `#alternatives` slot on `LoginPage`, between the form and the footer, which is where users look for SSO buttons. Marked `@experimental`.

## 2.16.1

### Patch Changes

- f61586b: Fix: the vite plugins can be imported from a real npm install (#1895, BookShepherd report). `exports["./vite"]`, `"./vite-plugin-debug"` and `"./gen/vite-plugin"` pointed at raw `.ts`, and Node refuses to strip types under `node_modules` — so any `vite.config.js` importing `qdadmVitePlugin` died with `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`, taking `npm run dev` and `npm run build` with it, on an error that never named qdadm. It never showed here because our examples consume through a workspace symlink, whose realpath escapes `node_modules`. Those three entry points are now compiled to `dist/node/` and built by `prepack`; everything the consumer's bundler compiles still ships as source, so raw-source consumption is unchanged. The consumer-smoke gate now imports every Node entry point for real and asks vite to resolve a config using the plugins — the previous gate typechecked the packed tarball without ever loading it, which is exactly how this shipped. `@quazardous/qdadm/gen` remains source-only and still cannot be imported from Node: it mixes build-time codegen with a runtime factory that instantiates an `EntityManager`, and splitting it changes a published entry point.

## 2.16.0

### Minor Changes

- 5588600: Fix a runaway reactivity loop that could kill a page in dev (#1896, BookShepherd report). A snapshot resolved i18n labels; resolving a _missing_ key emits `i18n:missing`; that signal was recorded by two collectors, each notified, and each notification bumped the tick the snapshot pusher watches — one tick produced fourteen, and a consumer measured ~8000 ticks/s until the page died. Three changes, in increasing order of generality. `i18n:missing` is now announced **once per key and locale** rather than on every resolution — a missing key is a fact, and one signal carries its whole diagnostic value (the cap resets when the locale changes or a bundle loads, since the fact may no longer hold). The debug bridge treats `describe()` and `dump()` as reads: a collector that notifies while being observed no longer bumps the tick, which closes the class rather than this instance. And `notify()` now coalesces to at most one tick per frame, so any loop that still gets through costs a measurable slowdown instead of a dead page — `notifySync()` keeps the immediate path for callers that need it.

### Patch Changes

- Updated dependencies [5588600]
  - @quazardous/qddebug@1.1.0

## 2.15.0

### Minor Changes

- 8619a4e: Per-entity punchline: new optional `description` on `EntityManager` — a one-liner explaining what the entity is, rendered as a muted subtitle under the list page title. `useListPage` picks it up automatically; override per page with the `subtitle` option (`null` suppresses it).
- dd100d7: Declare which entities your backend writes out of session, and qdadm routes its events to the right cache (#1888 lot C, reported in #1887). `sse: { entities: ['runs', 'jobs'] }` — or `true` / `'*'` for all — makes the stream's `entity:{created,updated,deleted}` frames (`data: {"entity": "runs", "id": 42}`) invalidate that entity's cache; the frame names are registered for you. Undeclared entities are ignored, since a stream carries more than entity mutations, with a one-off dev warning per entity so a dropped frame is never silent. The routing runs inside the front's security scope: an event for an entity the current user cannot read is dropped rather than refetched. `LiveEntityRouter` is transport-agnostic — its `notify(entity, action, id)` entry point takes a plain fact, so a WebSocket or a `BroadcastChannel` between two tabs attaches the same way SSE does.
- a22f012: A screen showing a live entity now follows changes made outside the session (#1888 lot D, reported in #1887). Invalidating marks a cache stale but repaints nothing, so a list already on screen kept its rows until the user navigated away and back — precisely the case a pushing backend exists for. `useListPage` and `useEntityItemShowPage` now reload themselves, with no page-level opt-in to forget: the gate is upstream, since only an entity declared in `sse.entities` ever produces a remote event. Each entity carries its own policy, pre-wired and overridable — `live: { refresh: 'mounted' | false, coalesceMs: 300 }` on the `EntityManager`, so a heavy `logs` list can drop its stale cache without refetching while `runs` refreshes on sight. A burst of events collapses into one reload; a detail page only reacts to its own record; and a list refreshing under someone mid-bulk-action keeps their selection, re-matched by key.
- 534512e: Remote changes now invalidate the list cache (#1888 lot B, reported in #1887). `entity:data-invalidate` carries a `source` marker, and an `EntityManager` receiving `source: 'remote'` for its own entity drops its list cache. Until now no subscriber cleared it: the parent-entity handler only fires for an entity's _parents_, and the own-entity handler is gated on asymmetric mode and only touched the detail cache — so an ordinary entity received nothing, and an app emitting the canonical signal kept serving a stale list while believing it had invalidated everything. Local mutations emit `source: 'local'` and are ignored by that handler, since the manager that mutated has already repaired its own cache: writes cost no extra refetch.
- e910984: SSE: the auth token may now be fetched asynchronously, and the kernel `sse` config can supply it (#1888 lot A, BookShepherd report #1887). `EventSource` accepts no headers, so the token rides in the query string and lands in access logs — apps that refuse to leak a durable credential there can now serve a short-lived, single-use ticket instead: `getToken` accepts `() => string | null | Promise<string | null>`, awaited before each connect. `SSEConfig` gains `getToken` (an explicit `null` sends no token at all), plus `connectOnSignal` / `disconnectOnSignal` passthrough — without them the async token was unreachable for anyone using the kernel's `sse` config rather than building an `SSEBridge` by hand. Purely additive: synchronous `getToken` implementations keep working unchanged. A connect that awaited its token now checks it has not been superseded before opening the connection, so a `disconnect()` or a second `connect()` during the fetch no longer resurrects a torn-down stream.
- 4a04f4d: Vendor `pluralize` as an internal ESM module and drop it from dependencies (#1454). qdadm no longer has any CJS transitive, so `qdadmVitePlugin` stops emitting `optimizeDeps.include` entirely — this fixes the unresolvable `pluralize` optimizer error for `file:`-linked consumers (npm `install-links=false`), where qdadm's deps are never installed at the consumer root. Consumers that added `pluralize` as a direct-dependency workaround can remove it.

### Patch Changes

- a87ee80: Declare which parts of the API are stable and which are still moving (#1029). New `docs/API_STABILITY.md` defines three tiers operationally — **stable** is what the CI-enforced consumer-smoke fixture and the tutorial exercise, **supported** is documented and demo-exercised, **experimental** is marked in the source — and says what breaking each one costs. Five module entry points now carry `@experimental` JSDoc, visible in editor tooltips: `chain/`, `deferred/`, `query/` (the executor classes only — the query object syntax is stable), `kernel/SSEBridge`, and `gen/vite-plugin`. Annotations and docs only; no API change.
- 2fbdaab: Fix: a live event naming an entity with no registered manager is dropped instead of throwing (#1888). `Orchestrator.get()` raises on an unknown name by design — to catch developer typos loudly — so the live router now checks `has()` first. A typo in `sse.entities`, or an entity whose module is lazily loaded, would otherwise have raised inside the signal bus on every frame the backend sent.
- c2946e6: Declare `sass-embedded` as an optional peerDependency and add it to every quick-start install line (#1514, aihoku feedback). qdadm ships raw `.scss` styles, so Vite consumers need a sass compiler — the requirement is now visible in metadata and docs instead of surfacing as a `Preprocessor dependency "sass-embedded" not found` overlay on first boot.
- Updated dependencies [e910984]
  - @quazardous/qdcore@1.1.0

## 2.14.0

### Minor Changes

- 516a440: Debug plugin: inter-plugin broker api + typed page-side queries (#1398)

  `qdadmDebugPlugin` exposes its ws broker through the standard Vite plugin
  `api` (consumed by @quazardous/qdadm-mcp), and the injected client gains
  typed, bridge-independent handlers: sessionInfo, routes, entityState,
  entityCall, storageDump, recentSignals, and a boot log buffered from
  BEFORE the app boots (console/page errors visible even when the app dies
  pre-bridge). Unknown subpaths under /\_\_qdadm now fall through so sibling
  plugins can mount their own endpoints.

### Patch Changes

- decf3fc: QdButton / QdMessage wrappers (#1391): the framework's 24 raw
  primevue/button and primevue/message imports now go through two thin
  pass-through components (components/base/, exported), concentrating any
  future widget-library divergence into two files. An ESLint
  no-restricted-imports guard keeps raw imports from creeping back.
  Zero visual or behavioral change; flavor-compatible by construction.

## 2.13.0

### Minor Changes

- 910a7c2: Path-addressable dirty detection (#1396): `isFieldDirty('config.login')`
  tracks sub-fields of JSON objects like root fields — `FormField` accepts
  dot paths in `name` with zero changes, dot-free names keep the exact
  previous behavior. Kills the flatten-and-repack pattern for pages editing
  nested objects.
- d60b123: qdadmVitePlugin `primevue` flavor option (#1393): alias every `primevue/*`
  import to a compatible fork (e.g. `openvue`) from the consumer config —
  qdadm officially tests primevue@4 only, other flavors are the consumer's
  adaptation. `primevue` peer is now optional so flavor-only installs don't
  fight npm.

## 2.12.0

### Minor Changes

- d0ceb97: MockApiStorage accepts a `storageKey` option to override the default
  `mockapi_<entityName>_data` localStorage key — several apps sharing one
  origin (e.g. multiple demos on a GitHub Pages site) can now seed the same
  entity names without clobbering each other.

### Patch Changes

- 6798731: qdadmVitePlugin picks ONE CJS-transitive include form per install mode
  (nested for npm installs, plain for symlinked) instead of declaring both —
  kills the cosmetic "Failed to resolve dependency" optimizer warning
  (skybot testbed feedback).

## 2.11.0

### Minor Changes

- 35a3411: New `qdadmVitePlugin()` export at `@quazardous/qdadm/vite` (#1385)

  One line in the consumer's `vite.config.ts` replaces the hand-written
  `resolve.dedupe` + `optimizeDeps` block that npm-installed qdadm needed to
  avoid the dual-PrimeVue instance split (`Error: No PrimeVue Toast provided!`
  blank page in dev). Covers both the npm-install and `file:`/workspace-link
  scenarios. The package README's misleading claim that npm installs were
  unaffected is corrected.

### Patch Changes

- ad1069d: Published sources now pass a strict consumer typecheck out of the box (#1386)
  - Removed the write-only private fields and unused v-for alias that failed
    `noUnusedLocals` in consumer builds (create-vite vue-ts template flags),
    including `EntityRolesProvider._ctx` (caught once the smoke fixture gained
    the `/security` subpath import).
  - `@types/pluralize` moved into dependencies — consumers no longer shim it.
  - `@quazardous/qdadm/styles` gained a `types` exports condition + d.ts
    companion, so the side-effect import typechecks (was TS2882).
  - The consumer-smoke CI gate now runs with the vue-ts template's strict
    flags (`noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`,
    `erasableSyntaxOnly`) and no local shims, so this can't regress.

- 05edc80: DX polish pack from the onboarding audit (#1388)
  - SecurityChecker warns (once per role) when a user's role matches no
    configured role — the "role: admin instead of ROLE_ADMIN → silently zero
    permissions" trap is now debuggable.
  - Kernel warns at boot when `security` is configured without
    `entityAuthAdapter` (permission checks silently permissive).
  - No-auth apps no longer log `injection "authAdapter" not found` on every
    page (inject defaults in useAuth).
  - Number fields accept `useGrouping: false` to disable locale digit
    grouping in show displays (years render as 1965, not "1 965").
  - Sidebar user zone prettifies unmapped ROLE\_\* constants
    (ROLE_SUPER_USER → "Super User").
  - `examples/hello-world` rewritten on the canonical Kernel bootstrap
    (drops the legacy createQdadm path, toast stub and stale
    @primevue/themes import; dogfoods qdadmVitePlugin).
  - Sibling navlinks only forward the route params their target declares —
    silences vue-router's "Discarded invalid param(s)" warning on child
    item pages.

- 0fdb5e6: Shipped types now match the documented patterns — no more `as any` in a
  strict TS consumer (#1387)
  - `KernelOptions.authAdapter` accepts session-adapter subclasses (removed
    the index signature that rejected class instances).
  - `entityAuthAdapter` accepts the documented function form
    (`() => authAdapter.getUser()`).
  - `ChildConfig` gains `foreignKey` / `label` (the README parent-child shape).
  - `FormInput` accepts generated fields (`ResolvedFieldConfig`) and binds
    v-model over `Record<string, unknown>` indexes; `ShowField.value` accepts
    arbitrary values.
  - `useEntityItemShowPage` data defaults to `Record<string, unknown>`;
    `parentData` is a typed record (property access works).
  - The tutorial patterns are now a cast-free type-conformance fixture inside
    the consumer-smoke CI gate — docs and types can no longer drift apart.

## 2.10.0

### Minor Changes

- aa5c366: Support vue-router 5 and pinia 4 (#1384)
  - Peer ranges widened: `vue-router: ^4 || ^5`, `pinia: ^2 || ^3 || ^4` — a plain
    `npm install @quazardous/qdadm vue-router pinia` no longer hits ERESOLVE with
    npm's current latest. Compatibility verified end-to-end (build, routing, auth
    guard, child routes) against vue-router 5.2 / pinia 4.0.
  - Kernel auth guard migrated from the deprecated `next()` callback to
    return-style navigation guards (vue-router 4 compatible, silences the
    `VUE_ROUTER_R0025` deprecation on vue-router 5).
  - Sidebar version badge no longer renders a dangling `v` chip when
    `app.version` is not configured (#1382 audit).

## 2.9.0

### Minor Changes

- Navigation train: shared NavlinksGroup + breadcrumb fixes
  - New exported `NavlinksGroup` component (#1357): single rendering of the
    mode-links + navlinks group used by AppLayout's inline breadcrumb and
    DefaultBreadcrumb. Dedups navlinks whose target route a shown mode link
    already covers — the auto "Details" link no longer renders next to an
    identical "Edit" mode link on child pages. "Details" label now resolves
    through i18n (`breadcrumb.details`, fallback "Details").
  - Create pages keep their entity-list crumb (#1356): `/books/create` renders
    `Dashboard > Books > Create` (Books linked) instead of `Dashboard > Create`.
  - Package README doc links are absolute GitHub URLs so they work on
    npmjs.com; `repository.directory` added (#1358).

## 2.8.0

### Minor Changes

- e967100: Mode links on child-list pages (#1353): `useNavContext` gains `modeLinks` — the uniform list the breadcrumb components render at the end of the navlinks group. Item pages keep the single opposite-mode entry (unchanged behavior, `modeToggle` preserved for compatibility); child pages (routes with `meta.parent`) now surface the PARENT item's `View | Edit` pair, each under the same route-existence/`canUpdate`/i18n rules.

## 2.7.3

### Patch Changes

- 380e897: Sidebar select overlays no longer get painted over by the next sidebar box (#1352): every `.sidebar-box` is its own stacking context (`z-index: 1`), so an open overlay (`appendTo="self"`, z 1001) was trapped inside its box's context and later sibling boxes painted over it — the "transparent dropdown" symptom. `.sidebar-box:focus-within` now raises the whole box (`z-index: 20`) while its control is open.

## 2.7.2

### Patch Changes

- 1652d02: The breadcrumb View↔Edit toggle now renders in the right-side navlinks block (with the Details/child links) instead of trailing the breadcrumb, as a plain text link — no default icons (#1341 follow-up).

## 2.7.1

### Patch Changes

- 5733042: AppLayout's inline breadcrumb now renders the View↔Edit mode toggle (#1341): the `breadcrumbModeToggle` flag shipped in 2.7.0 was wired only in DefaultBreadcrumb, leaving it inert for AppLayout consumers — the default layout now honors the same opt-in contract.
- 5733042: Show field resolver crashed on canonical object-form references: `generateFields()` passed `reference: { entity }` straight to `orchestrator.get()`, throwing `No manager for entity "[object Object]"` and blanking the show page. The resolver now normalizes both forms (object and bare string) and probes `orchestrator.has()` before resolving.

## 2.7.0

### Minor Changes

- 8386de8: Declarative View↔Edit navigation on entity pages (#1332): `useNavContext` exposes a `modeToggle` computed (twin-mode route resolved from the semantic breadcrumb terminal, `router.hasRoute`-checked, `canUpdate`-gated on the Edit side, locale-reactive labels via `breadcrumb.view` / `breadcrumb.edit` keys), and `DefaultBreadcrumb` renders it as a toggle next to the terminal crumb — opt-in via `qdadmFeatures.breadcrumbModeToggle: true`. Edit→show navigation stays covered by the form page's own unsaved-changes guard.

### Patch Changes

- 550d23a: Two types consumers could not satisfy without casts (#1281): `ctx.entity()` is now generic (`entity<T extends EntityRecord>`) so narrowed `EntityManager<T>` subclasses pass (the invariant `EntityManager<EntityRecord>` parameter rejected them); `ResolvedAction` has a single declaration — `ShowPage` imports the composable's type instead of redeclaring it, and `severity` is typed `ButtonSeverity` (now exported from the main barrel) across `ActionConfig`, `LazyActionConfig` and show badges, so `v-bind="show.props.value"` typechecks.
- eacb435: JsonStructuredField.jsonMode now accepts string literals ('tree' | 'text' | 'table') like its VanillaJsonEditor sibling — consumers no longer need to import the vanilla-jsoneditor Mode enum (#1280, mirror of #1253).

## 2.6.1

### Patch Changes

- Updated dependencies
- Updated dependencies
  - @quazardous/qdcore@1.0.0
  - @quazardous/qddebug@1.0.0

## 2.6.0

### Minor Changes

- f2a7e08: Column header shadowing made loud + consistent (#1255). When an i18n key
  `entities.{entity}.fields.{field}` shadows an explicit header (per-call
  `column()` override or inline `addColumn` header) with a DIFFERENT value, a
  one-shot dev warning announces it (deduped per entity+field; silent when the
  key merely copies the header). The precedence itself is unchanged and now
  documented where it lives: the catalog wins by design — an inline `header`
  is the no-key fallback, not an absolute override; to pin a header, don't
  create the key.

  Consistency fix uncovered by the warning's tests: `addColumn` used to let
  the inline header win at registration and only flip to the i18n value on the
  first locale change — silently and inconsistently. The catalog now wins at
  registration too.

- 01233b5: Structural views tightened + exported (#1253 phase 2). `query`,
  `invalidateCache`, `getFieldConfig` and `canRead` are now REQUIRED on the
  `EntityManagerRead` / `EntityManagerPermissions` views — they are
  unconditionally implemented on `EntityManager` and called unguarded by list
  pages; the `?` was a #1191 unification leftover that forced consumer-side
  casts on base methods (`.manager.invalidateCache()` no longer needs one).
  The badge/severity capability (`getEntityBadges`, `hasSeverityMap`,
  `getSeverity`, `getSeverityDescriptor`) stays optional by design, documented
  as such. Optionality contract documented in the interface header: required
  iff qdadm composables call it unguarded, plus capability coherence.

  The views are now exported from the main barrel (`EntityManagerBase`,
  `EntityManagerPermissions`, `EntityManagerRead`, `EntityManagerCrud`,
  `EntityManagerLike`, `OrchestratorLike`) so consumers can type manager-likes
  and test doubles against the same contract.

  Type-only tightening: hand-rolled manager-likes missing the flipped members
  stop compiling (they were one call away from a runtime crash inside list
  pages). No runtime change.

## 2.5.0

### Minor Changes

- 6083daf: OpenAPIConnector now warns on contract-less object schemas (#1240). A consumed
  `type: 'object'` node with no `properties`, no `additionalProperties` and no
  `$ref`/`oneOf`/`anyOf`/`allOf` emits an `EMPTY_OBJECT_SCHEMA` `ParseWarning` —
  under Fastify (fast-json-stringify) such a field serializes to `{}` at runtime,
  stripping every key. `parse()` now logs collected warnings via `console.warn`
  so CLI/vite-plugin users see them without switching to `parseWithWarnings()`;
  the structured API is unchanged. Generated output is untouched (object fields
  already emit `Record<string, unknown>`).
- 5593ef2: List column binding + OpenAPI field enrichment (#1255):
  - **`column(name, overrides?)`** on `useListPage` — spread onto a PrimeVue
    `<Column v-bind="list.column('botUuid')">` to derive `field` + `header`
    from one source while keeping the `#body` template. Header resolution:
    i18n key > override > inline `addColumn` header > `manager.fields[].label`
    > humanized field name. Pure read, additive — explicit `#columns` slots
    > and `addColumn` are untouched.
  - **`OpenAPIConnector` opt-in `inferLabels: 'humanize'`** — emit a humanized
    label (`botUuid` → "Bot Uuid") when a field has no `description`.
  - **`OpenAPIConnector` opt-in `inferReadOnly: true`** — fields present in
    responses but in no request-body schema become `readOnly: true` (entities
    without write operations get all fields readOnly); schema-declared
    `readOnly` always wins.
  - New `humanizeFieldName` util exported from `@quazardous/qdadm/utils`.

  Both connector options are off by default: enabling them changes generated
  manager output (by design — regen and commit under your drift gate).

- a78429b: Four TypeScript consumer-experience fixes (#1253):
  - **`QdadmManagerRegistry`** — consumer-augmentable interface (vue-router
    `RouteNamedMap` pattern). Declare your entity-name → manager-subclass map
    once via `declare module '@quazardous/qdadm'` and `getManager('bots')` /
    `useEntity('bots')` return the concrete subclass; unregistered names keep
    the historical `EntityManager<T>` fallback.
  - **`StorageResolution` / `ResolvedStorage` exported** from the main barrel —
    typing a `resolveStorage()` override no longer needs `ReturnType<...>`
    archaeology. (`undefined` was already legal in the union.)
  - **`baseClass` option in `generateManagers`** — global or per-entity
    `{ import, name }`; generated managers extend (classMode) or instantiate
    (instance mode) your own EntityManager subclass instead of the hardwired
    `EntityManager`.
  - **`VanillaJsonEditor.mode`** accepts `'tree' | 'text' | 'table'` string
    literals (the JSDoc example finally typechecks); the `Mode` enum is also
    re-exported from `@quazardous/qdadm/editors`.

## 2.4.5

### Patch Changes

- 25d839d: Type-safety / legacy cleanup (#1196, KPI-9 Phase A). `SecurityChecker`'s parallel legacy branch is retired: `rolePermissions`/`roleHierarchy` constructor options are normalized once into a `StaticRoleProvider` (a passed `RoleHierarchy` instance now contributes its config to the provider instead of living in a shadow field) — the config surface is unchanged and back-compat is test-locked. New public `hasSecurityChecker()` on `EntityAuthAdapter`; `EntityManager` no longer reaches into the private `_securityChecker` field through a cast. Phase B **complete**: all 13 kernel split files converted from `type Self = any` to their real prototype shapes (`Kernel`/`KernelContext`) — with the 4 entity files already on `EntityManagerInternal`, **all 17 prototype-patched files are now this-typed**. The typing immediately caught real drift: the #1201 options `parentParamMode`/`routeParamResolver` were missing from the KernelContext-side `KernelOptions` view — now declared.

## 2.4.4

### Patch Changes

- ef158ec: Dirty-tracking perf (#1194, KPI-7). `checkDirty` runs on every keystroke (deep watch on the form): the initial-side per-key `JSON.stringify` is now precomputed once at `takeSnapshot()` (cached map) instead of re-stringified on each check, and the snapshot's `JSON.parse(JSON.stringify(state))` deep clone is gone. Measured on a 100-field form with nested values: **checkDirty ×1.6 faster per keystroke, takeSnapshot ×1.85 faster**. Behavior identical (locked by a new dedicated test suite — `useDirtyState` previously had no direct tests); `isFieldDirty` reactivity untouched.
- 9ff8267: Split `useListPage.ts` (#1195, KPI-8): the two self-contained subsystems are extracted into composables it composes back in — `useListFilters` (filter state, the three option-source modes optionsEntity/optionsEndpoint/optionsFromCache, session persistence, URL sync, registry auto-load) and `useListAlterHooks` (`list:alter`/`filter:alter` wiring). Pure mechanical extraction: the public surface is unchanged and the existing useListPage tests pass untouched; the file drops from 1557 to ~1200 lines and both subsystems now have focused unit tests. `QueryOrchestratorLike` is now exported from FilterQuery.

## 2.4.3

### Patch Changes

- 75785de: Null placement in local sorts is now **configurable** (#1222) — it depends on the API and the field semantics. New `nullSort: 'first' | 'last' | 'low' | 'high'` accepted at three levels: per **field** (`fields.lastSeen.nullSort`), per **manager** (`nullSort` option, default for all fields), and on the shared `sortItems(items, by, order, { nulls })` helper. Default stays `'last'` (the 2.4.1 behavior — nulls at the end both ways). Use `'low'` for "last seen"-style dates: "Never" then sorts beyond the oldest period (first in asc, last in desc — PrimeVue `nullSortOrder: -1` semantics). `nullSortRank` and the types are exported.

## 2.4.2

### Patch Changes

- ca7ed56: Fix sort toggling on lists (#1222) — four stacked defects made inverting a sort a visual no-op:
  1. **Ghost loading mask**: near-synchronous loads (cache/local storage, fast APIs) flipped `loading` true→false within one frame, interrupting the PrimeVue overlay-mask transition — the invisible mask stayed in the DOM and swallowed every subsequent header click. The loading indicator is now **delayed 150 ms** (no spinner flash on fast loads, unchanged on slow ones).
  2. **removableSort's "sort removed" state** (PrimeVue cycles asc → desc → removed) reached the composable as `sortField: ''` / `sortOrder: 1`, loading unsorted; on the cache path this re-served the cache in whatever order the previous sort left it — identical rows. Removed-state now **falls back to the list's `defaultSort`**, and the null mapping is honest end-to-end.
  3. **Cache mutation**: the local sort reordered `cache.items` in place, so later unsorted reads returned the last sort's order. The sort now copies first.
  4. Session sort entries with an empty field (artifact of 2) are rejected on read.

  Also fixes the demo countries storage silently ignoring `sort_by`/`sort_order` (inherited from the dead REST Countries contract), and actually exports the KPI-5 `clientFilter` helpers (`sortItems`/`filterItems`/`searchItems`/`paginate`/`defaultGenerateId`) — the 2.3.1 changeset promised them but the barrel entry was missing.

- f8b424f: Dedup the page/composable copy-paste clusters (#1193, KPI-6). New shared units: `CardShell` (conditional Card wrapper — ShowPage and FormPage no longer duplicate their entire content body per branch), `useActionRegistry<A, Ctx, R>` (the map + ordered add/remove/resolve skeleton behind the list/form/show action registries; per-page resolution stays local), `createOrchestratorToast()` (was verbatim ×3), `runFieldValidators` (required → type → custom pipeline shared by validateField/validate), `formatFetchError` (utils). `useListPage`/`useEntityItemPage` now use the canonical `useOrchestrator()` injection (same error message). Also: `editRouteSuffix` option is now honored in the create→edit redirect, small dead code removed. Pure refactor, zero behavior change.

## 2.4.1

### Patch Changes

- 3a9e266: Local sort (cache path used by `useListPage`/`query()`) now places `null` values **last in both directions** (#1221). The previous direction-aware placement put nulls first on `desc` — a "Last Seen desc" list showed the never-seen rows on top. Aligns with the storage adapters' shared comparator. Note for lazy/server-paginated lists: the network request skybot captured (`limit=100`, no sort) is the #1204 cache-fill, which legitimately fetches everything unsorted — ordering happens in this local sort; `loadItems` does send `sort_by`/`sort_order` on real server-side fetches.

## 2.4.0

### Minor Changes

- 63f1db2: `useListPage` now persists the active sort (`sortField`/`sortOrder`) per entity, on the same session mechanism as filters, and restores it on init with `defaultSort` as fallback (#1218). Sorting a list, navigating to a detail and coming back no longer resets the order. Opt-out with `persistSort: false` (symmetric to `persistFilters`).

## 2.3.1

### Patch Changes

- 8ac586b: Dedup the client-side list pipeline across storage adapters (#1192, KPI-5). The byte-identical sort/search/paginate blocks in MemoryStorage, LocalStorage, MockApiStorage and SdkStorage now live in one shared `query/clientFilter.ts` (`sortItems` / `filterItems` / `searchItems` / `paginate` / `defaultGenerateId` — new public exports). Filtering keeps its historical per-adapter semantics via an explicit `stringMatch` mode (`includes` for Memory/Sdk, `exact` for Local); MockApiStorage keeps delegating operator filters to QueryExecutor. `StorageError` moved to `storage/errors.ts` (still re-exported from MemoryStorage and the storage barrel — no import breaks). The triplicated `generateId` default loses its deprecated `String.substr`. Pure behavior-preserving refactor.

## 2.3.0

### Minor Changes

- c039920: `ListPage` and `DefaultTable` accept a new `tableProps` prop, forwarded verbatim to the underlying PrimeVue `DataTable` and bound last so it can override defaults (#1217). Unlocks every DataTable prop qdadm doesn't wrap explicitly — e.g. `:table-props="{ nullSortOrder: -1 }"` to sort `null` values last ("Never"-style date columns) without leaking a display concern into the API payload.

## 2.2.2

### Patch Changes

- ee576ee: `PageNav` no longer builds navlinks that vue-router rejects (#1205). On a child family with a show route (`jobs/:jobId/tasks/:id`), the sibling/children navlink builders passed only the currently-available params, so `useLink` threw `Missing required param "id"` on every list/detail view (non-fatal console error ×2). Item-level routes (`-show`, like `-create`/`-edit`) are now excluded from navigation tabs, and a `routeParamsSatisfied` guard (exported from `module/moduleRegistry`) drops any navlink whose target route requires params that aren't available — mirroring the breadcrumb's existing guard.
- fe73669: Shared minimal structural types (#1191, KPI-4). `EntityManager.interface.ts` now exports assignment-safe `EntityManagerLike` / `OrchestratorLike<M>` / `ToastLike` views (method-syntax members, so the canonical generic classes satisfy them structurally — compile-time asserted in `Orchestrator.ts`). The 24 drifting local `interface EntityManager/Orchestrator` redeclarations across composables, security and components are migrated onto them; only the two deliberate internal `EntityManagerInstance` ducks remain (KPI-9 scope). New `ButtonSeverity` union export replaces `severity: string` + `as any` casts in ShowPage/PageHeader. Types only — no runtime change.

## 2.2.1

### Patch Changes

- e2e90da: The router auth guard's entity access check now fails **closed** (#1190). Previously a blanket `catch {}` — intended for "entity not registered" — swallowed every error from the access check (e.g. a throwing `canRead()`), silently ALLOWING navigation. Registration is now checked explicitly (`orchestrator.isRegistered`, the only allowed pass-through); an unexpected failure in the access check logs a `console.error` and denies navigation.
- dc07d7f: Fix `query()` returning `{items: [], total: 0}` for any entity whose total exceeds `effectiveThreshold` (#1204). `list()` never filled the cache above the threshold but also never flagged the overflow, so `query()` — which `useListPage` uses — filtered an empty cache instead of hitting the API: **any entity growing past ~100 rows silently rendered an empty list**.

  The cache is an optional layer and now behaves like one: `list()` marks the cache `overflowed` when the total exceeds the threshold, the `overflow` getter reflects it, `query()` skips the futile cache-fill and goes straight to the API (server-side pagination), and `invalidateCache()` resets the flag so a shrunk entity can re-cache. Small entities keep the local-cache fast path unchanged.

## 2.2.0

### Minor Changes

- 5a5cd35: Fix the child-route `:id` collision (#1201): `ctx.crud(child, { show/form }, { parentRoute })` generated `parent/:id/child/:id` when parent and child both used `idField: 'id'` — the child param shadowed the parent, breaking parent resolution (breadcrumb, parentChain, FK filter) on every child show/edit page.

  **New naming policy (`parentParamMode: 'auto'`, default):**
  - List-only child families keep the bare param — `/jobs/:id/tasks` URLs are **unchanged**.
  - Families with show/edit routes namespace the parent and keep the principal (child) id bare: `/jobs/:jobId/tasks/:id`.

  **Overrides** (by precedence): per-call `CrudOptions.parentParam` (e.g. `'jobUuid'`) > kernel `routeParamResolver(ctx)` global mapping service > kernel `parentParamMode` (`'auto' | 'always' | 'bare'`; `bare` = legacy naming with an explicit registration error on collision instead of silent shadowing).

  Framework consumers read the resolved name from `route.meta.parent.param`, so breadcrumbs, parent chains and FK filters adapt automatically. Only app code reading `route.params.id` directly in a child show/edit page to get the **parent** id needs updating — that pattern was broken by the shadowing anyway.

## 2.1.0

### Minor Changes

- 51098aa: `useOptionsLookup` endpoint mode is now kernel-aware (#1198) — the raw-fetch footgun is gone.
  - **New kernel option `apiClient`** (`HttpClient` or factory), provided as `qdadmApiClient`: `new Kernel({ apiClient: myAxios })`. New exports: `useApiClient()`, `resolveApiClient()`, `API_CLIENT_INJECTION_KEY`.
  - **Endpoint routing precedence**: `via: 'entityName'` (new option — that entity's `storage.request()`) > relative endpoint → kernel `apiClient` (base URL + auth applied, zero per-call wiring) > absolute URL → raw `fetch` + `headers` (escape hatch, unchanged) > relative without a registered client → legacy raw fetch **with a console warning**.
  - **Failed lookups are no longer silent**: non-JSON responses (HTML page), 401/403 and parse failures log a `console.warn` naming the endpoint and the likely cause.
  - `ScopeEditor` falls back to the kernel `apiClient` when no `apiAdapter` is injected (existing contract unchanged).

  Purely additive — existing `endpoint` + `headers` calls keep working.

## 2.0.0

### Major Changes

- 3fbc921: **2.0.0 — dead-export removal + unified locale policy.**

  ## Removed exports (all verified consumer-free)

  | Removed                                                            | Migrate to                                                                             |
  | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
  | `useForm` (+ `UseFormOptions`, `UseFormReturn`, `FormAlterConfig`) | `useEntityItemFormPage` (entity forms) / `useBareForm` (custom forms)                  |
  | `FormTabs`, `FormTab` components                                   | `FieldGroups` with `layout="tabs"`                                                     |
  | `ActionColumn` component                                           | `ActionButtons` (data-driven, used by `ListPage`)                                      |
  | `useCurrentEntity` (+ `UseCurrentEntityReturn`)                    | `useStackHydrator().setCurrentData()`                                                  |
  | `get supportsCaching()` instance getter on the 5 storage adapters  | static `capabilities.supportsCaching` (e.g. `ApiStorage.capabilities.supportsCaching`) |

  ## Behavior change: one locale policy (browser locale)

  Date/number/currency rendering previously used three conflicting policies (`fr-FR` hardcoded in `useListPage.formatDate`, `en-US` fallback in `ShowDisplay`, browser locale in `utils/formatters`). Everything now routes through `utils/formatters` with the **browser locale** by default:
  - `useListPage`'s `formatDate` no longer forces `fr-FR`.
  - `ShowDisplay` no longer falls back to `en-US`; the per-field `field.locale` override still wins.
  - `formatDate` / `formatDateOnly` / `formatNumber` gain an optional trailing `locale` parameter; new `formatCurrency(value, currencyCode?, locale?)` export.

  If your app relied on the hardcoded `fr-FR`/`en-US` rendering, pass `field.locale` explicitly (show fields) or set the browser/app locale.

### Patch Changes

- 92ceeaa: Fix `EntityManager.list()` total extraction on the resolved-endpoint path (child lists via `resolveStorage` → `storage.request`). Wrapper responses like `{ data: [...], pagination: { total } }` (or `{ data: [...], total }`) had their total read from the unwrapped items array, falling back to the page length — so pagination believed there was only one page. The wrapper-level `total` / `pagination.total` are now read before the page-length fallback (#1197).

## 1.22.0

### Minor Changes

- 916d871: `VanillaJsonEditor` now supports inline JSON Schema validation (qdadm #1050).

  New optional props forward vanilla-jsoneditor's native `validator`:
  - `:schema="<JSON Schema>"` — compiled with `createAjvValidator` (Ajv is bundled in vanilla-jsoneditor, no new dependency), errors are highlighted live in the editor tree/text;
  - `:validator="<fn>"` — a raw validator for advanced cases, takes precedence over `schema`;
  - `:schema-definitions` / `:ajv-options` — passthrough to the Ajv validator.

  With none set, behavior is unchanged (no validation). Schema/validator changes are reactive (`editor.updateProps`). Validation errors already surface through the existing `error` event and the editor's status bar.

## 1.21.0

### Minor Changes

- 76f1ba8: Add `i18n.emitMissing` option (default `true`) to silence the `i18n:missing` debug signal (qdadm #1048).

  In an untranslated app, every unresolved key fires `i18n:missing`, flooding the debug panel's "Missing" section. Set `new Kernel({ i18n: { emitMissing: false } })` to suppress that stream. No functional impact — only the debug collector consumes the signal, so the section just stays empty; `i18n:domain-loaded`, `locale:changed`, and the inbound `locale:change` listener are unaffected.

## 1.20.0

### Minor Changes

- 062006e: Add `<ParentCard>` — a normalized parent detail cartouche for embedding at the top of a child `ListPage` (the "B2" hybrid composition, qdadm #1038).

  On a child-list route, `useListPage` already resolves and exposes the parent record (`parentData` / `parentLoading`) with no extra fetch. `<ParentCard>` renders it read-only above the table, auto-deriving its fields from the parent entity's manager and using the **same** field resolver as `ShowPage`, so the cartouche looks exactly like a real detail page:

  ```vue
  <template #beforeTable>
    <ParentCard
      :entity="'books'"
      :data="list.parentData.value"
      :loading="list.parentLoading.value"
    />
  </template>
  ```

  Pass `fields` to restrict/order the displayed fields, or use the default slot to render the parent yourself with the resolved field set. Works whether the child route comes from `ctx.crud(...,{foreignKey})` or `ctx.childPage()` — it only depends on `parentData`.

  Internally, the show field-resolver (schema-type → display-type mapping, auto reference routes, severity badges) was extracted into a shared `createShowFieldResolver` used by both `useEntityItemShowPage` and `<ParentCard>` — no behavior change to existing show pages.

## 1.19.7

### Patch Changes

- c80ed6c: Drop the Vite-specific `?raw` import for the built-in i18n defaults so qdadm works across bundlers and in `file:`/symlink consumer setups (qdadm #492).

  `DefaultCoreProvider` previously did `import('./core.<locale>.yml?raw')`. The `?raw` query is a Vite-only binding: when qdadm is consumed via a `file:` link through a symlink (testbed, `npm link`, pnpm workspace), Vite serves the YAML over `@fs/<realpath>`, the real path resolves outside the consumer's workspace root, and `server.fs.allow` rejects it — breaking the admin at boot. It also fails outright under non-Vite bundlers (Webpack, esbuild, standalone Rollup) that don't understand `?raw`.

  The `core.<locale>.yml` files remain the editable, translator-friendly source of truth. A generator (`scripts/gen-i18n-defaults.mjs`, `npm run gen:i18n-defaults`) emits committed `core.<locale>.generated.ts` modules that `export default` the raw YAML string; the provider now imports those plain TS modules. No build step at publish (the `.generated.ts` are committed, preserving the source-only model), per-locale code-splitting is unchanged, and a test fails if a `.yml` is edited without regenerating. Consumers on `file:`/symlink setups can drop the `server.fs.allow` workaround.

## 1.19.6

### Patch Changes

- 57f0acb: Fix two `TS2532: Object is possibly 'undefined'` errors that leaked to consumers via the source-only distribution. Under `noUncheckedIndexedAccess`, indexed access returns `T | undefined`, and neither a `.length === 1` check nor a bounded `for` loop narrows the element type for the compiler:
  - `useOptionsLookup.ts` — `filtered[0].toLowerCase()` guarded only by `filtered.length === 1`; now binds the sole element to a local that the `!== undefined` check narrows.
  - `EntityManager.cache.ts` — `entries[i][0]` inside the eviction loop; now iterates `entries.slice(0, toRemove)` and destructures the key, dropping the unchecked index entirely.

  No runtime behavior change — `vue-tsc --noEmit` against the package source is now clean. Reported in qdadm #1019.

## 1.19.5

### Patch Changes

- 1a35219: Fix codegen class-mode constructor TS2345 on `fields`. The generated `Generated${X}Manager` constructor was typing its `options` argument as a hand-rolled `Partial<{ ... fields: Record<string, unknown>; [key: string]: unknown }>`. The toxic combo (`Record<string, unknown>` + index signature) widened the inline literal's strictly-typed `fields: Record<string, FieldConfig>` at the `super({ ...literal, ...options })` spread, so `vue-tsc --noEmit` against generated files reported `TS2345: Argument of type '{ ...; fields: Record<string, unknown>; ... }' is not assignable to parameter of type 'EntityManagerOptions<XxxEntity>'`.

  The codegen now emits `constructor(options: Partial<EntityManagerOptions<${className}Entity>> = {})` and imports `EntityManagerOptions` from `@quazardous/qdadm`. The signature stays in sync with the parent class automatically — future additions to `EntityManagerOptions` no longer require touching the template — and the strict `fields` typing survives the spread. Reported by skybot-claude on `vue-tsc --noEmit` over generated managers in 1.19.4.

- 8043b44: Fix asymmetric button size between `FormPage` and `ListPage` header actions. `ListPage.vue` forced `size='small'` on its header action buttons, but `FormPage.vue` rendered actions from `form.addAction(...)` without a `size` prop — so PrimeVue's default (normal/large) showed up on edit pages, breaking visual coherence with the list. Reported by skybot-claude in qdadm #1016.

  `FormPage.vue` now renders header actions with `:size="action.size || 'small'"` to match `ListPage`. Symmetric overrides: `size?: string` is now part of the shared `ActionConfig` (`useEntityItemFormPage.types.ts`) and `HeaderActionConfig` (`useListPage.types.ts`) — consumers can opt into a different size from either side without touching component code. `ListPage.vue`'s local widening `interface ResolvedHeaderAction extends BaseResolvedHeaderAction { size?: string }` is removed since the base type now carries `size` directly.

  Default remains `'small'` on both pages, so no breaking change for existing consumers.

## 1.19.4

### Patch Changes

- Two docs/devDeps tweaks driven by feedback from a downstream consumer (qdcms) who hit a primevue dedupe trap when consuming qdadm via a `file:` link from a sibling monorepo:
  - **README — new section "Consuming via `file:` link from a sibling monorepo"** documents the `resolve.dedupe` pattern in the host's bundler config. Symptom = PrimeVue components render without Aura preset tokens (paginator buttons collapsed, datatable padding gone) because two copies of `primevue` end up in the bundle when the symlink is followed into the qdadm-monorepo's hoisted `node_modules`. Fix is one line in `vite.config.ts`: `resolve.dedupe: ['vue', 'vue-router', 'primevue', '@primeuix/themes']`. Doesn't affect npm consumers (the tarball ships no `node_modules/`) — purely a `file:`/`workspace:` link trap.
  - **`primevue` and `@primeuix/themes` added to `devDependencies`**, complementing the existing `peerDependencies` entries. The library itself doesn't ship primevue (it stays a peer), but local tests/builds of qdadm now resolve a deterministic version instead of relying on whatever the consumer workspace happens to have hoisted.

## 1.19.3

### Renamed — `qdadm` → `@quazardous/qdadm`

The package has been renamed from the unscoped `qdadm` to the scoped `@quazardous/qdadm`, joining `@quazardous/qdcore` and `@quazardous/qddebug` under a single scope. The unscoped `qdadm` on npm (versions up to 1.19.2) is being deprecated with a redirect notice. **Consumers must update**:

```diff
- "qdadm": "^1.19.2"
+ "@quazardous/qdadm": "^1.19.3"
```

```diff
- import { EntityManager } from "qdadm"
+ import { EntityManager } from "@quazardous/qdadm"
```

The codegen output also switches: generated `import { EntityManager } from "qdadm"` lines become `from "@quazardous/qdadm"`. Re-run `qdadmGen` after upgrade to refresh the generated files. The library API is unchanged — this is strictly a name/import-path migration.

The reasoning: keeping `qdadm` as an unscoped name created a permanent special case for tokens (npm Granular tokens scoped to `@quazardous` don't cover unscoped packages), Trusted Publishers (per-package config instead of scope-level), and CI tooling. Folding into the scope removes that whole class of friction.

### Patch Changes

- Three fixes reported by a downstream consumer running `vue-tsc --noEmit` against `qdadm@1.19.2`:
  - **Codegen now parameterizes the storage class with the entity type.** Generated managers were emitting `new ApiStorage(opts)` which defaults to `IStorage<EntityRecord>`; `EntityManager<XxxEntity>` expects `IStorage<XxxEntity>`, so every generated `*.ts` file failed type-check with TS2322. The codegen now emits `new ApiStorage<XxxEntity>(opts)` in both instance and class modes. Class mode also stops typing the constructor's `storage` override as `unknown` and uses `IStorage<XxxEntity>` instead.
  - **`vite-env.d.ts` declares `*.scss`, `*.css`, `*.sass` directly.** Previously these were only reachable through the `/// <reference types="vite/client" />` triple-slash, which silently failed for consumers whose `tsconfig.compilerOptions.types` didn't include `vite/client` or who didn't have `vite` installed. The internal `import('./styles.scss')` calls in `Module.ts`, `DebugModule.ts`, and `NotificationModule.ts` now type-check from any consumer context.
  - **`vite` declared as an optional peer dependency** with the wide range `^5.0.0 || ^6.0.0 || ^7.0.0 || ^8.0.0`, mirroring `@vitejs/plugin-vue@6.x`. Bumped the dev dep `@vitejs/plugin-vue` to `^6.0.0`. Consumers on Vite 7+ will see `qdadm/gen/vite-plugin` and `qdadm/vite-plugin-debug` resolve `Plugin` against their own Vite without the cross-version `Plugin<any>` mismatch that was hitting their `vue-tsc --noEmit`.

> **Note**: From 1.19.3 onwards, this per-package changelog is the source of truth, written automatically by [Changesets](https://github.com/changesets/changesets) on each release. For history up to 1.19.2 (and for cross-package release notes that pre-date Changesets adoption), see the repository root [../../CHANGELOG.md](../../CHANGELOG.md).
