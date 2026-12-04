# Forms & Field Widgets — the full editing surface

> **Where to start for forms.** This guide covers *how fields are rendered and
> edited*. For the **form page lifecycle** (builder, save/delete actions, mode
> detection, groups) see [crud.md#form-page](./crud.md#form-page). For *which
> page composition to reach for* see [page-compositions.md](./page-compositions.md).

qdadm forms are a small **façade stack**: you describe fields once on the
`EntityManager`, and the form layer renders the right input for each one. When
the built-in inputs aren't enough, you drop a **rich widget** into the same slot
— it keeps the form's dirty-tracking and validation for free.

```
EntityManager.fields ──> useEntityItemFormPage (builder) ──> FormPage
                                                               └─ #fields slot
                                                                   └─ FormField (label + error + dirty)
                                                                       └─ FormInput      ← façade: type → PrimeVue input
                                                                          or a widget    ← LookupField / KeyValueEditor / Json* …
```

---

## 1. The form façade — `FormInput`

`FormInput` is the **per-field façade**: hand it a resolved field config and it
renders the matching PrimeVue input from `field.type`. This is what makes a basic
form a one-liner — you never pick the input component by hand.

```vue
<template #fields>
  <FormField v-for="f in form.fields.value" :key="f.name" :name="f.name" :label="f.label">
    <FormInput :field="f" v-model="form.data.value[f.name]" />
  </FormField>
</template>
```

### Built-in type → input mapping

| `field.type` | Rendered input |
|---|---|
| `text` / `email` | `InputText` |
| `password` | `Password` (toggle mask) |
| `number` | `InputNumber` |
| `textarea` | `Textarea` |
| `select` | `Select` (options / `optionLabel` / `optionValue`) |
| `boolean` | `Checkbox` (binary) |
| `date` / `datetime` | `DatePicker` (ISO-string ↔ `Date` conversion) |
| *(anything else)* | falls back to `InputText` |

`FormInput` reads `placeholder`, `disabled`, `readonly`, and the select option
keys straight off the field config. Set them in the `EntityManager` field
definition (see [crud.md#field-definition](./crud.md#field-definition)) and they
flow through automatically.

---

## 2. `FormField` — label, error, dirty (works with **any** input)

`FormField` is the wrapper that gives a row its label, validation error, and
dirty marker. It does **not** care what's inside — `FormInput`, a raw PrimeVue
component, or a rich widget all behave the same. It pulls `isFieldDirty`,
`getFieldError`, `handleFieldBlur`, and `formSubmitted` from the form via
`inject`, so a hand-placed widget still participates in validation and the
unsaved-changes guard.

| Prop | Purpose |
|---|---|
| `name` | **Required.** Field key (drives dirty + error lookup) |
| `label` | Row label |
| `hint` | Helper text under the input |
| `error` | Override error message (custom validation) |
| `showErrorOnSubmit` | Only show the error after submit |
| `fullWidth` | Stretch the field row |

### Labels name their control

The label points at the control inside the field. Clicking it focuses the
field, and screen readers and agents read the field by its label.

- `FormInput` binds the id with each PrimeVue control's own prop.
- A widget put directly in the slot takes the id after render. If it already
  has an id of its own, it keeps it and the label points there.
- An element a `<label for>` cannot name, such as a `div` with
  `role="combobox"`, gets `aria-labelledby` instead.
- The ids are unique per field instance, so two forms on one page do not
  collide.

When a widget needs the ids passed explicitly, take them from the slot:

```vue
<FormField name="author" label="Author" v-slot="{ inputId, labelId }">
  <AutoComplete v-model="form.data.value.author" :inputId="inputId" :ariaLabelledby="labelId" />
</FormField>
```

### Nested values (path-addressable dirty)

`name` accepts dot paths: a `FormField` bound to a sub-field of a JSON
object tracks dirty like any root field —

```vue
<FormField name="config.login" label="Login">
  <InputText v-model="form.data.value.config.login" />
</FormField>
```

`isFieldDirty('config.login')` compares that exact path between the current
form and the snapshot. No flattening via `transformLoad`/`transformSave`
needed. Dot-free names behave exactly as before. (Repeatable rows —
`items.0.foo` with add/remove shifting indices — are not index-stable;
prefer keys that don't move.)

---

## 3. Dropping a custom widget into a form

When a field needs more than a plain input — an entity picker, a key/value map,
a JSON blob — **skip `FormInput` and put the widget directly inside `FormField`**.
Everything else (dirty state, error display, the guard) keeps working because it
lives on `FormField`, not on `FormInput`.

```vue
<template #fields>
  <div class="form-grid">
    <!-- ordinary fields via the façade -->
    <FormField v-for="f in simpleFields" :key="f.name" :name="f.name" :label="f.label">
      <FormInput :field="f" v-model="form.data.value[f.name]" />
    </FormField>

    <!-- a rich widget in the same grid -->
    <FormField name="quotas" label="Quotas">
      <KeyValueEditor v-model="form.data.value.quotas" valueType="number" :min="0" :max="100" />
    </FormField>

    <FormField name="bookId" label="Book">
      <LookupField v-model="form.data.value.bookId" :lookup="bookLookup" />
    </FormField>
  </div>
</template>
```

That's the whole integration story — there is **no widget registry**; widgets
are plain components you render where you want them.

---

## 4. Widget catalog

These ship with qdadm and are the "rich" side of the form surface. Most are in
the main bundle; the editors on optional peers live in their own subpaths,
`@quazardous/qdadm/editors/json` (`vanilla-jsoneditor`) and
`@quazardous/qdadm/editors/yaml` (`@quazardous/vanilla-yamleditor`), so the heavy
deps stay opt-in. `@quazardous/qdadm/editors` is the same as `/editors/json`.

### Entity picker — `LookupField` (+ `LookupPickerDialog`)

The go-to input for a **reference to another entity**, backed by
`useOptionsLookup`. Two UI modes, single or multiple selection.

```vue
<!-- inline autocomplete (default) -->
<LookupField v-model="form.data.value.bookId" :lookup="bookLookup" />

<!-- modal picker for large datasets -->
<LookupField v-model="bookId" :lookup="bookLookup" pickerMode="picker"
  :pickerColumns="['title', 'author']" pickerTitle="Select a Book" />

<!-- multi-select (chips inline, checkboxes in picker) -->
<LookupField v-model="conditions.tags" :lookup="tagLookup" multiple />
```

| Mode | UI |
|---|---|
| `inline` (default) | `AutoComplete` with dropdown button |
| `picker` | readonly input + search button → modal `DataTable` (`LookupPickerDialog`) |

### Key/value & domain editors (main bundle)

| Widget | Edits | Notable props |
|---|---|---|
| `KeyValueEditor` | array of `{key, value}` | `valueType` (`number`\|`text`), `min`/`max`/`step`, `keySuggestions`, `showSign`, `colorize` |
| `LanguageEditor` | array of `{code, fluency, primary}` | `label`, `help` |
| `ScopeEditor` | array of `resource:action` scope strings | `scopeEndpoint`, `scopePrefix`, `defaultResources`, `defaultActions` |
| `PermissionEditor` | a list of `namespace:action` permissions | segment-aware autocomplete (type `au` → `auth:` → actions) and the wildcards [`PermissionMatcher`](security.md) reads: `**`, `**:read`, `logs:**`, `logs:*:read`. The keys to suggest: `permissions` (a plain `string[]`, labels `permissions.<key>` from the catalogue) or `permissionRegistry` |

### JSON family

| Widget | Subpath | Use |
|---|---|---|
| `JsonViewer` | main | Read-only formatted JSON with syntax highlighting |
| `JsonEditorFoldable` | main | JSON editor with collapsible top-level sections (`:defaultExpanded`) |
| `VanillaJsonEditor` | `/editors/json` | Full tree/text/table editor (`vanilla-jsoneditor`), **inline JSON-Schema validation** via `:schema` |
| `StructuredField` | main | **Structured ↔ raw dual**, the raw face in JSON or YAML: a slot for your structured editor, or a form drawn from a `schema`, and a toggle to the raw editor |
| `QdSchemaForm` | main | A value's form drawn from its JSON Schema: typed fields, groups that fold, masked secrets (StructuredField's face from a schema) |
| `JsonStructuredField` | `/editors/json` | `StructuredField` with the JSON face, under its JSON prop names |

```js
// the vanilla-jsoneditor-backed widgets are opt-in:
import { VanillaJsonEditor, JsonStructuredField } from '@quazardous/qdadm/editors/json'
```

#### Inline schema validation — `VanillaJsonEditor`

Pass a JSON Schema and errors are highlighted live in the editor (Ajv is bundled
in `vanilla-jsoneditor`, no extra dep). A raw `:validator` takes precedence for
advanced cases.

```vue
<VanillaJsonEditor v-model="rules" :schema="rulesSchema" />
<VanillaJsonEditor v-model="rules" :validator="myValidator" />
```

#### The structured/raw dual — `StructuredField`

This is the "edit it as a form **or** as raw text" pattern: the default slot is
your structured editor, and a `SelectButton` toggles to the raw face of the same
`v-model`, in JSON or YAML. Leaving the raw face while its text is invalid is
blocked by default.

```vue
<StructuredField v-model="myData" format="yaml">
  <MyStructuredEditor v-model="myData" />   <!-- structured face -->
</StructuredField>                          <!-- raw face provided -->
```

The raw faces sit on optional peers, so each comes with its subpath: import
`@quazardous/qdadm/editors/json` or `@quazardous/qdadm/editors/yaml` once in the
app (a page, the main file). Without it, the field says which import is missing.

| Prop | Purpose |
|---|---|
| `modelValue` | The value (the raw face edits it too, unless `rawValue` is given) |
| `format` | `json` (default) or `yaml` |
| `rawValue` / `@update:rawValue` | Separate binding when the raw shape differs from the structured one |
| `mode` / `v-model:mode` | Controlled face (`structured` \| `raw`) |
| `defaultMode` | Initial face (default `structured`) |
| `rawHeight` | The raw editor's height (default `400px`) |
| `rawOptions` | The format's own options; JSON: `{ mode: 'text' \| 'tree' \| 'table' }`; YAML: `{ modes: ['text', 'tree', 'form'] }`, the views offered (default the text, and the tree with a `schema`) |
| `guardInvalid` | Block leaving the raw face while its text is invalid (default `true`); a refused switch shows why, until the text parses, never while typing; `@invalid` says when it changes |

The YAML face writes the value as YAML and reads back each valid text; a comment
typed there does not survive a trip through the structured face, which holds
only the value.

`JsonStructuredField` is `StructuredField` with `format="json"` under JSON names:
`jsonValue`, `mode: 'json'`, `jsonHeight`, `jsonMode`, `guardInvalidJson`,
`invalidJsonMessage`, `@json-error`.

#### A form from a schema — `QdSchemaForm`

Given a `schema` and no default slot, `StructuredField` draws its structured face
from the JSON Schema: a config sheet needs no hand-written form.

```vue
<StructuredField
  v-model="sheet" format="yaml" :schema="schema" :original="loaded" :problems="problems"
  :secret-mask="{ 'carrier.*.api_key': 'api' }"
  :can-reveal="mayReveal" :reveal-secret="(path) => api.secret(path.join('.'))" reveal-all
  @changed="(paths) => (dirty = paths)" @reveal="({ paths }) => audit(paths)"
>
  <template #[expiresSlot]>Expires on 2027-02-28</template>   <!-- expiresSlot = 'field-extra-carrier.dhl.password' -->
</StructuredField>
```

| Schema | Field |
|---|---|
| `boolean` | a switch |
| `integer` / `number` | a number (`minimum`, `maximum`) |
| `enum` | a choice |
| `string`, `format: uri` / `email` / `date` | a text input of that type; `x-suggestions` (else `examples`) offered while typing, then the app's values for `x-suggest` (see Suggestions), `x-placeholder` (else `examples[0]`) its placeholder |
| `string`, `format: textarea` | a text area |
| array of strings | chips |
| `object` (`properties`, `additionalProperties`) | a group that folds, with its dotted path |
| `format: password` or `writeOnly: true` | a **secret** (below) |
| anything else, or a key the schema does not list | read-only, to edit in the raw face |

The label is `title`, else the key; the help is `description`; `x-label` adds a
badge. Local `$ref`s are resolved. Groups are open down to `openDepth` (2), and
deeper ones open when they hold a change or a problem.

**Secrets.** A set secret shows as a value, never as a placeholder: a lock, its
mask in monospace, « set », its help (`x-placeholder`, else `description`) under
it. « Replace » opens a masked, empty input (« New value (unchanged if empty) »):
typed, it sets the value; emptied, it puts back the value it had; « Cancel »
closes it and restores the value. An empty secret is the input itself, its help as
placeholder. In the JSON face a secret
is its mask only: a mask left as it is keeps the secret, a key removed comes back
(removing its whole object removes it), anything else typed there is a new secret.

`secretMask` is vanilla-yamleditor's contract (#5644): `'full'` (default,
`••••••••` for any value), `'api'` (an API key's letter prefix, then the dots:
`sk_live_••••••••`), `'none'`, a function `(value, path) => string | null`, or
masks by path (`{ 'api.token': 'api', 'stores.*.password': 'full' }`: the exact
path wins, then the pattern with the fewest `*`). The mask runs on what the value
holds: only `'full'` shows nothing of it. A server that never sends secrets sends
them already masked and passes `(v) => v`.

**Reveal.** With `canReveal` and `revealSecret(path) => Promise<string>`, an eye on
a secret asks the app for its value and shows it in that field only, read-only,
for `revealTimeout` ms (30000; `0` until hidden). `revealAll` adds « Reveal all
secrets »; `revealSecrets(paths) => Promise<Record<pathText, string>>` fetches them
in one call. A revealed value never enters the `v-model` nor the raw face. `@reveal`
gives `{ paths }`, never the values, for the app's log. The app decides who may.

In the YAML face, with a `schema`, the editor gets the schema and these options,
and offers its text and its tree (`rawOptions.modes` chooses). The editor hides
the secrets itself: in the text, a secret's value shows as a lock and its mask,
kept as long as it is left as is, a value typed over it underlined; in the tree,
as in the form. A secret's eye reveals it one at a time (« Reveal all » is the
structured face's), and `@reveal` says so the same way: in the tree, in its field,
read-only; in the text, the gutter's eye writes the value in place of its mask,
editable. Hidden again unchanged (the eye, Escape, `revealTimeout`), the mask comes
back and nothing changed; edited, it is a new value. Undo undoes what was typed,
and a secret back to its value is masked again. A face registered with
`registerStructuredFace(format, component, { masksSecrets: true })` is trusted the
same way: it gets the real value and hides the secrets itself.

**Marks.** `original` (the value as loaded) marks each field that differs « modified »
(a secret by its masks, `sk_live_•••••••• → sk_test_••••••••`), and `@changed` gives
the changed paths, from either face. `problems` (`[{ path, message }]`, the path as
`a.b[0]` or segments) shows under its field, above the form when no field has that
path, and as a list in the raw face whose items open the field.

**Decorations.** `decorations` (`[{ path, icon, text, severity, tooltip, onClick }]`)
puts the app's icons on fields by path, such as a change waiting for review: after
the label in the form, and in the YAML face in every view of the editor (after the
key in its tree and form, in the text's gutter on the key's line, following it as
the text changes). `icon` is a CSS class (`'pi pi-github'`) or `(decoration) =>
HTMLElement`; without one, `text` (default `●`). `severity` (`info` by default,
`warn`, `danger`, `success`, `secondary`) colours it, through `--qd-deco-<severity>`
(else qdadm's tones). `onClick(path)` makes it a button, whose click goes no
further. They never touch the value, `@changed` nor the undo history; a path not in
the value is skipped. The JSON face has none.

**Suggestions.** A text field with `x-suggest: "<source>"` (a name the app
chooses: `"channels"`, `"meta-keys"`) asks `suggest(source, { path, prefix,
document })` when it gets the focus and after a 200 ms pause in the typing: `path`
in segments, `prefix` what is typed, `document` the whole value, so a source may
depend on another field. The answer is a list of values or of `{ value, label?,
description? }` (the label is what the list shows), sync or a promise. The field
offers its schema's list (`x-suggestions`, else `examples`) then the answer, each
value once (compared as text), the first kept: vanilla-yamleditor's rule, the
same in its views. Only the answer to the last question counts; a failing source
leaves the schema's list (a console warning) and never holds up the typing.
Without `suggest`, `x-suggest` alone offers nothing. The YAML face passes
`suggest` to the editor, for its form, tree and text (where it also completes keys
and values from the schema); the JSON face has none.

**Slots.** `#field-<path>` replaces a field (scope `{ value, path, schema, update,
problems, changed }`), `#field-extra-<path>` adds under it. The path has dots, which
a static `#name` reads as modifiers: name the slot through a dynamic `#[name]`.

`changedPaths`, `secretPaths`, `isSecret`, `maskValue`, `unmaskValue`,
`resolveSecretMask`, `secretMasks` and `mergeSuggestions` are exported for an app's own code. In the
demo: Features › Config sheet.

#### Permissions as chips or YAML

```vue
<script setup>
import { StructuredField, PermissionEditor } from '@quazardous/qdadm'
import '@quazardous/qdadm/editors/yaml'
</script>

<template>
  <FormField name="scopes" label="Scopes" full-width>
    <StructuredField v-model="form.data.value.scopes" format="yaml" raw-height="220px">
      <PermissionEditor v-model="form.data.value.scopes" :permissions="allScopes" />
    </StructuredField>
  </FormField>
</template>
```

In the demo: Security › API keys, a key's form.

#### Most common structured face — `LookupField multiple` over a catalog

In practice the structured slot is rarely a bespoke editor — it's usually a
**"pick + add from a catalog of allowed values"**, i.e. `LookupField multiple`
fed by [`useOptionsLookup`](#useoptionslookup--options-for-lookupfield). This is
the idiomatic way to edit a `string[]` whitelist as either a form **or** raw
JSON. Both faces bind the **same** `v-model` (the `string[]`); an empty list is a
meaningful value. Wrapping it in `FormField` keeps dirty-tracking and validation.

```vue
<script setup>
import { useOptionsLookup } from '@quazardous/qdadm'
import { LookupField } from '@quazardous/qdadm/components'
import { JsonStructuredField } from '@quazardous/qdadm/editors/json'

// entity-backed: goes through the registered EntityManager/storage,
// so base URL + auth are applied for you
const taskTypeLookup = useOptionsLookup({ entity: 'taskTypes', label: 'name', value: 'id' })
</script>

<template>
  <FormField name="taskTypes" label="Task Types" full-width hint="Empty = accept all.">
    <JsonStructuredField v-model="model" json-mode="text" json-height="200px">
      <LookupField v-model="model" :lookup="taskTypeLookup" multiple placeholder="Add a value…" />
    </JsonStructuredField>
  </FormField>
</template>
```

The structured face doesn't have to be a `LookupField` — any component works in
the slot (e.g. cascading `Select`s + add-button + chips fed by a manager method,
for composite values like `module:type`). The contract is only "binds the same
`v-model`".

### YAML family

For configuration files edited live: `@quazardous/qdadm/editors/yaml`, on
[`@quazardous/vanilla-yamleditor`](https://github.com/quazardous/vanilla-yamleditor) (an optional peer).
Its edits keep the file as written: comments, key order, quoting and indentation stay, so one changed field is a one-line diff.

```sh
npm install @quazardous/vanilla-yamleditor
```

| Widget | Use |
|---|---|
| `VanillaYamlEditor` | `v-model` on a YAML text, with three views: **Text** (CodeMirror), **Tree** (the document as nested `key: value` lines) and **Form** (generated from a JSON Schema) |
| `YamlConfigEditor` | The whole gesture on a live document: load, check, diff, reason, save, conflict, history |

#### `VanillaYamlEditor`

```vue
<VanillaYamlEditor v-model="yaml" :schema="schema" :problems="serverProblems" />
```

| Prop | Purpose |
|---|---|
| `modelValue` | The YAML text |
| `schema` | JSON Schema (subset): each field's control, label (`title`), help (`description`) and the built-in validation. Value labels with `oneOf: [{ const, title }]` (or `enum` + `x-enumLabels`), variants (`allOf`, `if` / `then`, `oneOf` with a `discriminator`), and `readOnly`, `deprecated`, `examples` per field |
| `validator` | `(value) => [{ path, message }]`, for extra checks |
| `problems` | Problems found elsewhere (a server check), shown on their line and field; `path` is an array or `a.b[0]` |
| `mode` / `v-model:mode` | `text`, `tree` or `form`. Default: `form` with a schema, `tree` without, `text` while the text does not parse |
| `modes` | The views offered, in the order of their buttons, e.g. `['form', 'text']` (default all three). The banner's **Go to the error** shows the text view even when it is not offered, and `v-model:mode` follows |
| `modeSwitch` | Show the view buttons (default `true`); the bar keeps its status. One offered view shows no buttons |
| `lint` | Warn on valid YAML that is likely a typo, such as `port :: 8080` (default `true`); warnings never block a save |
| `readOnly`, `height`, `mainMenuBar` | |
| `decorations` | `[{ path, icon, text, severity, tooltip, onClick }]`: the app's icons on entries, after the key in the tree and the form, in the text's gutter (vanilla-yamleditor's, passed as they are) |
| `suggest` | `(source, { path, prefix, document }) => values`: the app's values for `x-suggest` fields, in every view (see `QdSchemaForm`'s Suggestions) |
| `completion` | The text view completes keys (the missing ones, `required` first) and values (`enum`, `const`, suggestions) from the schema, on Ctrl+Space and while typing. Default: on with a schema; `false` turns it off |
| `removeButton` | Where the tree puts an entry's remove button (×), visible at rest: `'after'` its value (default) or `'before'` its key. A required entry has none; its key's tooltip says why (`core.yamlEditor.requiredEntry`) |
| `secretMask`, `canReveal`, `revealSecret`, `revealTimeout`, `onReveal` | Secrets (`format: password` / `writeOnly`): what a set one shows, and its value seen on the app's terms (vanilla-yamleditor's options, passed as they are; `onReveal(path)` never gets the value) |

`@status` gives the parsed value, the syntax errors and the problems after each change. While the text has a syntax error, the view never changes by itself: the tree and the form show its last valid state, read only, under a banner with the first error and a **Go to the error** button (`core.yamlEditor.unparsable`, `syntaxErrorAt`, `goToError`); switching to them stays possible. In the text, the error shows at its line.

Schema titles and descriptions go through the catalogue, so they can be i18n keys. The editor's own texts are `core.yamlEditor.*`.

#### `YamlConfigEditor`

```vue
<YamlConfigEditor :adapter="restYamlAdapter('/api/conf/filters')" @saved="onSaved" />
```

Saving is one gesture:
1. the server's `check`. Its problems and the schema's show on their field, and they block the save;
2. a before/after diff, with a required **reason**. Above it, the keys the change touches (`filters.paris.min_stock`, up to 8, then "+N more"); a click goes back to that field in the editor. A change to comments or layout only lists no key;
3. a single `save` against the loaded `revision`.

If someone saved in between, the server answers 409 and the editor shows their version next to yours, with the keys they changed since you loaded it. You can load theirs, or keep yours and review it against theirs before saving.

**History** lists past revisions (who, when, reason, diff). "Load this version" puts one back in the editor, and you save it like any other change. Leaving the page with unsaved changes asks first (`guard`, on by default). `readOnly` comes from the prop or from the loaded document; `mode`, `modes`, `modeSwitch` and `lint` go to the `VanillaYamlEditor` inside.

**Secrets.** The schema's secrets (`format: password`, `writeOnly: true`) and
`secretPaths` (paths the schema does not mark) are masked in the review, conflict
and history diffs: `••••••` on both sides, `•••••• (changed)` after when the value
changed. Only the display is masked: what is saved or restored is the real text.
The editor and the builder show a secret masked and empty, with `secretMask`
(`'full'`, `'api'`, `'none'`, a function, or masks by path); with `canReveal` and
`revealSecret(path)`, an eye shows its value in its field for `revealTimeout` ms,
and `@reveal` gives the path, never the value. The diff texts are
`core.yamlEditor.secretHidden` / `secretChanged`. In the demo: Features › Log rules.

`decorations` (`[{ path, icon, text, severity, tooltip, onClick }]`, the path as
segments) puts the app's icons on keys in every view of the editor, as
`VanillaYamlEditor` does; a new list replaces the last, and neither the text nor
the unsaved state moves. `suggest`, `completion` and `removeButton` go to that
editor, as on `VanillaYamlEditor`.

`builder` (`true`, or `{ handlers }`) adds a **Builder** view: the whole document built by clicking, its structure read from the loaded schema ([schema-builder.md](schema-builder.md)).

`rules: { vocabulary, path?, maxDepth? }` adds a **Rules** view beside the editor, where the rules of the document are built by clicking ([rule-builder.md](rule-builder.md)); both views edit the same document, with one undo history.

`@update:text` gives the text being edited, `textDelay` ms (300) after the last change, for a live trial of it; the component also exposes `text` and `document` (the vanilla-yamleditor `YamlDocument`) by ref.

`restYamlAdapter(url, { path?, fetch?, headers? })` speaks this contract. Pass your app's `fetch` for authentication. `path` adds `?path=a.b` to every call, to edit part of a document.

| Call | Request | Response |
|---|---|---|
| load | `GET <url>` | `{ yaml, schema?, revision?, readOnly? }` |
| check | `POST <url>/check` `{ yaml }` | `{ problems: [{ path, message }] }` |
| save | `PUT <url>` `{ yaml, reason, revision }` | `{ revision? }`, or 409 `{ yaml, revision }` |
| history | `GET <url>/history` | `[{ revision, author?, date?, reason?, before?, after }]` |

Any other transport implements `YamlConfigAdapter` (`load`, `save`, and optionally `check` and `history`). On a conflict, `save` throws `YamlConflictError(current)`.

### `useOptionsLookup` — options for `LookupField`

`LookupField` is fed by `useOptionsLookup`, which sources its options from one of
**three** places (and optionally maps each item to `{ label, value }`):

| Source | Call | Yields |
|---|---|---|
| **Entity** | `useOptionsLookup({ entity: 'botPools', label: 'name', value: 'id' })` | Options from a registered `EntityManager` |
| **Endpoint** | `useOptionsLookup({ endpoint: '/api/task-types', label, value })` | Options fetched from an API endpoint |
| **Static** | `useOptionsLookup({ static: ['a', 'b', 'c'] })` | A fixed in-memory list |

**Endpoint routing** *(since 2.1)* — register your API client once on the kernel
and relative endpoints Just Work (base URL + auth applied):

```js
new Kernel({ apiClient: myAxios })   // the same client your ApiStorages use
```

| Endpoint shape | Routed through |
|---|---|
| `via: 'entityName'` set | That entity's `storage.request()` (explicit, multi-API apps) |
| Relative (`/api/…`) | The kernel `apiClient` → base URL + auth, zero per-call wiring |
| Absolute (`https://…`) | Raw `fetch` + optional `headers` — the escape hatch for third-party APIs |
| Relative, **no** `apiClient` registered | Legacy raw fetch + a console warning |

Failed lookups are always diagnosable: a non-JSON response (HTML page), 401/403,
or a parse failure logs a `console.warn` naming the endpoint and the likely
cause — an empty autocomplete is never silent.

Omit `label`/`value` for a **pure** `string[]`/`number[]` source (suggestions are
the raw values); provide them for **mapped** mode when items are objects and the
label differs from the stored value. See the composable's docstring for
`displayMode` (`bracket` vs `hidden`) and custom `encode`/`decode`.

---

## 5. Non-entity / standalone forms — `useBareForm`

Not every form maps to a CRUD entity item. `useBareForm` is the **bare form
façade**: it gives you the same plumbing `useEntityItemFormPage` builds on —
dirty tracking, the unsaved-changes guard, auto page title and breadcrumb,
`cancel()` navigation — **without** an entity item lifecycle. Use it for wizard
steps, settings panels, or any custom save flow.

```js
const { dirty, isFieldDirty, takeSnapshot, cancel, guardDialog } = useBareForm({
  getState: () => ({ form: form.value }),
  routePrefix: 'agents',     // cancel() target + derived title
  entity: 'agents',          // optional: pull label/labelField from the manager
  guard: true,               // unsaved-changes modal
  onGuardSave: () => save(),
})
```

It provides `isFieldDirty`/`dirtyFields` to child `FormField`s (same `inject`
contract as the entity form), so the widget catalog above works inside a bare
form too. The layout renders the dialog: `AppLayout` and `BaseLayout` show the
guard a form registers. `FormPage` renders it itself only outside them, so a
page never shows it twice.

| Returns | What |
|---|---|
| `loading` / `saving` / `dirty` / `dirtyFields` | Form state |
| `isEdit` / `entityId` | Derived from the route |
| `isFieldDirty` / `takeSnapshot` / `checkDirty` / `reset` | Dirty tracking |
| `cancel` | Navigate back (to `routePrefix` or history) |
| `breadcrumb` / `pageTitleParts` | Auto metadata for `PageHeader` |
| `guardDialog` | State for the `UnsavedChangesDialog` |

---

## See also

- [crud.md#form-page](./crud.md#form-page) — form page builder, save/delete, mode detection, `FieldGroups` layouts.
- [crud.md#field-definition](./crud.md#field-definition) — declaring fields, types, validators on the `EntityManager`.
- [page-compositions.md](./page-compositions.md) — choosing the page composition (list / form / show / hybrids).
</content>
</invoke>
