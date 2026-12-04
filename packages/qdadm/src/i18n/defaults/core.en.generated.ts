/* GENERATED from core.en.yml — DO NOT EDIT.
 * Run `npm run gen:i18n-defaults -w packages/qdadm` to regenerate. */
export default `core:
  # A filter's "all" choice (#4692)
  filters:
    all: "All {field}"
    # A filter of several values (#5467): past the first few chosen; a group heading
    more: "+{count}"
    toggleGroup: "All of {group}"
    # Searched on the server (#5576)
    search: Search
    found: Found
    searching: Searching…
    searchFailed: "The search failed: {error}"
    typeToSearch: Type to search
    nothingFound: Nothing found
  # The list's refresh button (#5462)
  list:
    refresh: Refresh
    # A tree's toggles (#5639)
    expandAll: Expand all
    collapseAll: Collapse all
    # One node's toggle (#5672)
    expand: Expand
    collapse: Collapse
    members: "{count} members"
  # The table's own column headers (#4686)
  table:
    actions: Actions
  # Boolean values (#4686)
  values:
    "yes": "Yes"
    "no": "No"
  # The rich dialog (#5445)
  richDialog:
    readToEnd: Scroll to the end to continue
    required: Fill in what is required to continue
  # The app itself
  app:
    # The clickable sidebar version (#5445)
    whatsNew: "What's new (v{version})"
  actions:
    # The chevron of a split action (#5444)
    moreActions: "More actions: {action}"
    save: Save
    cancel: Cancel
    delete: Delete
    edit: Edit
    create: Create
    createEntity: "Create {entity}"
    update: Update
    createAndClose: Create & Close
    updateAndClose: Update & Close
    add: Add
    remove: Remove
    submit: Submit
    reset: Reset
    back: Back
    view: View
    next: Next
    previous: Previous
    close: Close
    confirm: Confirm
    search: Search
    filter: Filter
    clear: Clear
    refresh: Refresh
    export: Export
    import: Import
    logout: Logout
    profile: My profile
  tooltips:
    saveAndContinue: Save and continue editing
    saveAndReturn: Save and return to list
    unsavedChanges: Unsaved changes
  placeholders:
    search: Search…
    noSelection: Click to select…
  fields:
    id: ID
    created_at: Created at
    updated_at: Updated at
    created_by: Created by
    updated_by: Updated by
  messages:
    empty: No items available
    loading: Loading…
    noResults: No results
    noMatching: No matching items
    saved: Saved
    deleted: Deleted
    created: Created
    updated: Updated
    confirmDelete: Are you sure you want to delete this item?
    confirmDeleteTitle: Confirm Delete
    confirmDeleteItem: 'Delete {entity} "{label}"?'
    confirmDeleteThis: Are you sure you want to delete this {entity}?
    confirmBulkDelete: "Delete {count} {entities}?"
    confirmBulkDeleteTitle: Confirm Bulk Delete
  errors:
    required: Required
    tooShort: Too short (min {min})
    tooLong: Too long (max {max})
    invalid: Invalid value
    notFound: Not found
    unknown: An unknown error occurred
  # RoleGrantsEditor (#2313)
  roles:
    inherits: Inherits from
    inheritsHint: A role gets every grant of the roles it inherits from.
    noRoles: No other role to inherit from
    brings: "brings {count}"
    entities: Entities
    entity: Entity
    all: All
    ownRecords: own records
    others: Other grants
    othersHint: Wildcards and keys the registry does not know
    covers: "covers {count}"
    notRegistered: not registered
    remove: Remove
    via: "via {origin}"
  # LogStream (#4110)
  log:
    streaming: Streaming
    done: Complete
    stopped: Stopped
    failed: "Failed: {error}"
    lines: "{count} line | {count} lines"
    search: Search the log
    previous: Previous match
    next: Next match
    onlyMatches: Only matching lines
    errors: "{count} error | {count} errors"
    firstError: Go to the next error line
    wrap: Wrap long lines
    follow: Follow the end of the log
    download: Download the log
    copy: Copy the whole log
    copied: "Copied ({count} line) | Copied ({count} lines)"
    copyFailed: "Copy failed: {error}"
    newLines: "{count} new line, resume | {count} new lines, resume"
    empty: No output yet
  # EntityTimeline (#4111)
  timeline:
    actors: Filter by actor
    loading: Loading…
    empty: Nothing happened yet
    newEvents: "{count} new event | {count} new events"
    oldestFirst: Oldest first
    newestFirst: Newest first
  # PayloadViewer / PayloadDiff (#4112)
  payload:
    headers: "Headers ({count})"
    headerRow: First row is a header
    copy: Copy
    copied: Copied to the clipboard
    copyFailed: Could not copy
    download: Download
    showAll: "Show {count} row | Show all {count} rows"
    binary: "Binary content, {size}. First bytes:"
    malformed: "Not valid {format} ({error}), shown as text"
    expected: Expected
    captured: Captured
    identical: Identical
    unchanged: "{count} unchanged line | {count} unchanged lines"
    showSame: "Show {count} unchanged row | Show {count} unchanged rows"
    inline: Inline
    split: Side by side
  # EmailPreview (#4113)
  email:
    from: From
    to: To
    cc: Cc
    replyTo: Reply to
    date: Date
    noSubject: (no subject)
    allHeaders: "All headers ({count})"
    noParser: "A raw message needs a parser: pass parseMime from @quazardous/qdadm/email. Showing the source."
    tab:
      html: HTML
      text: Text
      source: Source
    imagesBlocked: "{count} remote image blocked | {count} remote images blocked"
    loadImages: Load images
    blockImages: Block images
    empty: This email has no body
    unnamed: (unnamed)
    inline: inline
    download: Download
  # TaskRunner (#4114)
  task:
    status:
      starting: Starting
      queued: Queued
      running: Running
      succeeded: Done
      failed: Failed
      cancelled: Cancelled
    cancel: Cancel the task
    close: Close
    background: Run in the background
    open: Open the task
    follow: Follow
    notRun: Not run yet
    readError: "Could not read the task ({error}), still trying"
    start: Start
    dontStart: Do not start
    typeToConfirm: "Type {value} to confirm"
    tray: "{count} running task | {count} running tasks"
    trayDone: Recent tasks
    clear: Clear finished
    # The phases frieze (#4655)
    phase:
      pending: To do
      running: Running
      done: Done
      failed: Failed
      cancelled: Cancelled
      skipped: Skipped
      subs: "{count} sub-phase | {count} sub-phases"
      filter: "Phase: {name}"
      showAll: Show the whole log
    # Tasks chained in one window (#4934)
    sequence:
      progress: "{done}/{total}"
      step: "Step {n}"
      pending: Waiting
      skipped: Not run
      why:
        error: An earlier step failed
        cancelled: The sequence was stopped
        reload: The page was reloaded
      back: Back to the list
      details: Show this step
      cancel: Stop the sequence
  # Waiting states (#4665)
  pending:
    reading: Reading…
    unavailable: Unavailable
    failed: "Could not read: {error}"
    retry: Retry
  # LoginPage (#4168)
  login:
    username: Username
    password: Password
    submit: Sign In
    or: or
    welcome: Welcome
    loggedInAs: "Logged in as {name}"
    failed: Login Failed
    invalidCredentials: Invalid credentials
    configError: Configuration Error
    noAuthAdapter: No auth adapter configured
    # Identity provider first (#4321)
    sso: Sign in
    providerHome: My account
    localFallback: Alternative login
    localSection: Alternative login
    noSso: No sign-in flow configured for this button
  # CardsDashboard (#4320)
  cardsDashboard:
    saveFailed: Could not save the arrangement
    saveFailedDetail: It stays as shown; try again.
    customise: Customise
    done: Done
    reset: Reset
    resetDone: Default arrangement restored
    hidden: Hidden cards
    noneHidden: None
    move: "Move {title}"
    moved: "{title}: card {position} of {total}"
    help: Arrow keys move the card, Home and End to the start or the end
    dragCancelled: Move cancelled
    pin: "Pin {title} at the top"
    unpin: "Unpin {title}"
    pinnedOne: "{title} pinned at the top"
    unpinnedOne: "{title} unpinned"
    hide: "Hide {title}"
    hiddenOne: "{title} hidden"
    restore: "Show {title}"
    restoredOne: "{title} shown"
    show: Show
    trayView: Show hidden cards as
    viewCards: Cards
    viewCompact: Compact
    # The catalogue, cards with parameters, sizes, sections (#5348)
    addCard: Add a card
    catalogue: Add a card
    catalogueEmpty: Every card is already on the board
    hiddenNow: "Hidden: it comes back where it was"
    add: Add
    addOne: "Add {title}"
    added: "{title} added"
    remove: "Remove {title}"
    removed: "{title} removed"
    cardTitle: Title
    choose: Choose…
    inSection: In the section
    paramRequired: Fill this in
    paramInvalid: "Not a valid value: {problem}"
    size: "Size of {title}"
    sizeValue: "{w} × {h}"
    sizeCell: "{w} wide, {h} high"
    sizeUnavailable: not for this card
    resized: "{title}: {size}"
    addSection: Add a section
    firstSection: Main
    newSection: New section
    sectionName: Name of the section
    sectionAdded: "Section {title} added"
    removeSection: "Remove the section {title}"
    sectionRemoved: "Section {title} removed, its cards moved to the first one"
    section: "Section of {title}"
    movedToSection: "{title} moved to {section}"
  # SessionsModule (#4336)
  sessions:
    title: Sessions
    banner: "Also signed in: {list}"
    bannerOne: "{name} (since {since})"
    present: Signed in now
    refresh: Refresh
    nobody: Nobody is signed in.
    who: Who
    via: Via
    since: Since
    seen: Last seen
    tabs: Tabs
    origin: Origin
    mine: you
    close: Close
    closeTitle: "Close the session of {name}"
    reasonPrompt: Why? It goes into the history.
    cancel: Cancel
    history: History
    noHistory: No history yet.
    when: When
    event:
      login: Signed in
      logout: Signed out
      refused: Refused
      closed: Closed
      expired: Expired
    by: By
    reason: Reason
    source: Source
    newer: Newer
    older: Older
  # NotificationPanel and NotificationBadge (#4171)
  notifications:
    title: Notifications
    unread: "Notifications, {count} unread"
    loading: Loading
    markAllRead: Mark all read
    clearAll: Clear all
    close: Close
    dismiss: Dismiss
    empty: No notifications
    justNow: just now
    minutesAgo: "{count}m ago"
    hoursAgo: "{count}h ago"
  # AppBanner (#4200)
  banner:
    label: Environment notice
    previous: Previous message
    next: Next message
    position: "{index} of {count}"
    close: Close this message
  # formatBytes in qdadm's own components (#4384)
  units:
    bytes:
      b: B
      kb: KB
      mb: MB
      gb: GB
      tb: TB
  # VanillaYamlEditor and YamlConfigEditor (#4303)
  yamlEditor:
    # Secrets (#5649)
    secretPlaceholder: Unchanged if left empty
    secretShow: Show
    secretHide: Hide
    secretReveal: Show the current value
    secretRevealFailed: The value could not be shown
    secretSet: set
    secretReplace: Replace
    secretCancel: Cancel
    secretNew: New value (unchanged if empty)
    secretWillReplace: Will replace the current secret
    # The text view's marker and a typed secret's tooltip: an app may state its own rule
    secretText: "A secret: left as is, it is kept; select it and type to replace it"
    secretHidden: "••••••"
    secretChanged: "•••••• (changed)"
    text: Text
    tree: Tree
    form: Form
    modes: View
    syntaxBlocked: "Fix the syntax errors before switching to the tree or the form"
    syntaxErrors: "{count} syntax error | {count} syntax errors"
    unparsable: "The text does not parse ({count} syntax error): its last valid state, read only | The text does not parse ({count} syntax errors): its last valid state, read only"
    syntaxErrorAt: "Line {line}: {message}"
    goToError: "Go to the error"
    requiredEntry: "Required: cannot be removed"
    warnings: "{count} warning | {count} warnings"
    colonKey: 'The key is "{key}": did you mean "{suggestion}:"?'
    spacedKey: 'The key "{key}" starts or ends with a space'
    addItem: Add item
    addKey: Add
    newKey: new key
    remove: Remove
    rename: Key name
    empty: (empty)
    alias: An alias, edit it in the text view
    count: "{count} entry | {count} entries"
    # The schema's checks in the text, the tree and the form (#5763)
    schema:
      type: "Must be {expected}"
      enum: "Must be one of: {values}"
      const: "Must be {value}"
      minimum: "Must be ≥ {n}"
      maximum: "Must be ≤ {n}"
      exclusiveMinimum: "Must be > {n}"
      exclusiveMaximum: "Must be < {n}"
      multipleOf: "Must be a multiple of {n}"
      minLength: "At least {n} characters"
      maxLength: "At most {n} characters"
      pattern: "Must match {pattern}"
      required: '"{key}" is required'
      additional: '"{key}" is not allowed here'
      propertyName: '"{key}" is not an allowed name here'
      minItems: "At least {n} items"
      maxItems: "At most {n} items"
      oneOf: "Must match one of: {variants}"
      deprecated: '"{key}" is deprecated'
    loading: Loading
    loadError: "Could not load: {message}"
    readOnly: Read only
    unsaved: Unsaved changes
    upToDate: Up to date
    check: Check
    checkOk: No problem found
    problems: "{count} problem | {count} problems"
    save: Save…
    review: Review the change
    noChange: Nothing changed
    reason: Reason
    reasonPlaceholder: Why this change? It goes into the history.
    confirmSave: Save
    saved: Saved
    saveError: "Could not save: {message}"
    cancel: Cancel
    revert: Discard changes
    before: Before
    after: After
    history: History
    historyEmpty: No history yet
    restore: Load this version
    restored: "Version {revision} loaded: review and save it to restore it"
    conflictTitle: Changed meanwhile
    conflictText: Someone saved this document after you opened it. Their version is on the left, yours on the right.
    changedKeys: "Changed:"
    theyChanged: "They changed:"
    moreKeys: "+{count} more"
    takeTheirs: Load their version
    keepMine: Keep mine and save over it
  # Cards (#5339): the envelope's words and the generic cards'
  cards:
    status:
      critical: Critical
      watch: To watch
      good: Good
      info: Info
    loading: Loading…
    unreachable: Source unreachable
    galleryUnreachable: "The source did not answer (timeout after 10 s)"
    empty: Nothing to report
    invalid: Invalid data
    moreProblems: "and {count} more"
    overdue: overdue
    compare:
      points: pt
    flash:
      info: Information
      warning: Warning
      critical: Critical
      dismiss: Dismiss
    viz:
      series: "{label} last {last}, lowest {min}, highest {max}"
      period:
        24h: over the last 24 hours
        7d: over the last 7 days
        30d: over the last 30 days
    trend:
      within: Within the normal
      outside: "{count} point outside the normal | {count} points outside the normal"
    split:
      others: Others
    funnel:
      loss: "−{count} between {from} and {to}"
    heat:
      low: Fewer
      high: "More (up to {max})"
    agenda:
      today: Today
      tomorrow: Tomorrow
      yesterday: Yesterday
      tomorrowAt: "Tomorrow {time}"
      yesterdayAt: "Yesterday {time}"
    ageUnit:
      min: min
      h: h
      d: d
    goal:
      of: "of {target}"
      reached: "{share} of the target"
      pace: "expected on {date}: {share}"
      ahead: ahead
      behind: behind
    bullet:
      target: "target {target}"
      aria: "{value}: {range}"
      poor: Poor
      fair: Fair
      good: Good
  # PermissionEditor (#5333)
  permissionEditor:
    placeholder: Type a permission…
    help: 'Type a permission (e.g. "entity:books:read"), Tab to complete'
    noMatch: No matching permission
    noPermissions: No permission to suggest
    all: All permissions
    actionEverywhere: "{action}, everywhere"
    anActionEverywhere: One action, everywhere
    allUnder: "Everything under {prefix}"
    directUnder: "Every {prefix} permission, one level"
    actionUnder: "{action} under {prefix}"
    subItems: "{count} sub-item | {count} sub-items"
  # StructuredField: a structured face and a raw JSON / YAML one (#5333)
  structuredField:
    structured: Structured
    invalid: "Invalid {format}: fix it before switching views"
  # Values a create reveals once: a key's token (QdRevealOnce, #5319)
  revealOnce:
    title: "{entity} created"
    warning: Copy it now. It is shown only this once and cannot be read again.
    copy: Copy
    copied: Copied
    copyFailed: "Copy failed: {error}"
    confirm: I have copied it
  # The run bar: walking a set of items one after the other (QdRunBar, useRun, #5343)
  run:
    bar: Run
    position: "{position} of {total}"
    order: "sorted by {order}"
    filter: "filter: {filter}"
    doneSince: "{count} done since it started | {count} done since it started"
    back: Back to the list
    prev: Previous
    next: Next
    saveAndNext: Save and go to the next
    finished: "The item is done | The {count} items are done"
    state:
      current: current
      done: done
      urgent: urgent
      todo: to do
  # Favourites and recents: the star, "Save this search", the two cards (#5349)
  # The settings menu behind the gear (#5401)
  ruleBuilder:
    rules: Rules
    editor: Editor
    addRule: Add a rule
    newRule: New rule
    unnamed: "Rule {n}"
    name: Name
    enabled: Enabled
    move: "Move {name}"
    duplicate: "Duplicate {name}"
    copySuffix: " (copy)"
    remove: "Remove {name}"
    when: When
    then: Then
    single: This condition
    combinator: Match
    all: All of
    any: Any of
    conditionType: Condition
    operator: Operator
    threshold: Threshold
    addCondition: Add a condition
    addConditions: Add conditions
    addGroup: Add a group
    removeCondition: Remove this condition
    addAction: Add an action
    removeAction: Remove this action
    editInText: Edit in the text
    empty: No rule yet.
    unparsable: "The YAML has syntax errors: fix them in the text first."
    failed: "That change could not be made: {error}"
  # The form drawn from a schema (QdSchemaForm, #5645)
  schemaForm:
    set: set
    replace: Replace
    cancel: Cancel
    newValue: New value (unchanged if empty)
    willReplace: Will replace the current secret
    modified: modified
    revealSecret: Reveal the secret
    hideSecret: Hide the secret
    showTyped: Show what you typed
    hideTyped: Hide what you typed
    revealAll: Reveal all secrets
    hideAll: Hide all secrets
    addValue: Add a value
    removeValue: "Remove {value}"
    rawHint: Edit it in the raw face
  schemaBuilder:
    builder: Builder
    empty: No item yet.
    item: "Item {n}"
    newItem: New item
    addItem: Add an item
    addField: Add a field
    removeField: "Remove {name}"
    noSections: The schema has no list to build.
    key: Key
    valueOf: "Value of {key}"
    addKey: Add a key
    removeKey: "Remove {key}"
    addEntry: Add a value
    removeEntry: Remove this value
  layout:
    count: "{count} shown"
    countOf: "{count} of {max} shown"
    overMax: "beyond the maximum: not shown"
    params: "Parameters of {title}"
    apply: Apply
  edgeBar:
    open: Open the panel
    close: Close the panel
    pin: Pin the panel
    unpin: Unpin the panel
    resize: Resize the panel
    resizeHint: Drag to resize; double click for the default width
    panels: Side panels
    unread: "{label}, {count} unread"
  settingsMenu:
    label: Settings
    back: Back to the menu
    menu: Menu
    empty: Nothing to set here.
  favorites:
    seeAll: See all
    seeAllCount: "See all ({count})"
    add: "Add {label} to favourites"
    remove: "Remove {label} from favourites"
    removed: "{label} removed from favourites"
    undo: Undo
    undoLabel: "Put {label} back in favourites"
    saveSearch: Save this search
    searchSaved: Search saved
    removeSearch: "Search saved: remove it from favourites"
    searchName: Name of the search
    save: Save
    title: Favourites
    none: "No favourites yet: the star beside a page title adds one"
    recentTitle: Recent
    noneRecent: Nothing opened yet
    noEntity: No favorites entity is declared
    noRecentsEntity: No recents entity is declared
    kind:
      item: Records
      list: Lists
      search: Searches
      board: Boards
  # A domain's board (QdDomainBoard, #5352)
  board:
    source: "Source: {source}"
    readAt: "read {when}"
    openSource: "open {source}"
    retry: Try again
    change: "{change} on the period before"
    same: Same as the period before
    timelineBars: "Volume from {from} to {to}"
  # The domain bar (#5389)
  domainBar:
    label: "{domain}: its pages and indicators"
    nav: "{domain} pages"
    indicators: "{domain} indicators"
    compact: Compact bar
    expand: Full bar
    badge: "{count} — {title}"
    unreachable: "{title}: unreachable ({error})"
    invalid: "{title}: data that does not fit"
    loading: "{title}: loading"
  # NotFoundPage
  notFound:
    title: Page not found
    message: The page you're looking for doesn't exist or has been moved.
    home: Back to Home
# The breadcrumb (useBreadcrumb, useNavContext, PageNav).
breadcrumb:
  home: Home
  dashboard: Dashboard
  details: Details
  view: View
  edit: Edit
`
