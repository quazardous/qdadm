/**
 * QdSchemaForm's model (#5645): a value's fields read from its JSON Schema,
 * its secrets and their masks, and the paths a change touches.
 *
 * Pure functions on plain values: the form, StructuredField's raw face and the
 * tests share them. The masks follow vanilla-yamleditor's `secretMask`
 * contract (#5644), so an app gets the same look from both without needing
 * that peer here.
 */

/** A JSON Schema node, read loosely */
export type JsonSchemaNode = Record<string, unknown>

/** A path in a value: keys and indexes */
export type ValuePath = (string | number)[]

// --- Paths ---

/** A path as text: `a.b[0].c` */
export function pathKey(path: ValuePath): string {
  let out = ''
  for (const seg of path) {
    if (typeof seg === 'number') out += `[${seg}]`
    else out += out ? `.${seg}` : seg
  }
  return out
}

/** A path from text (`a.b[0]`, `a.*.b`, `a[*]`) or as it is */
export function toPath(path: ValuePath | string): ValuePath {
  if (Array.isArray(path)) return path
  const out: ValuePath = []
  for (const part of String(path).split('.')) {
    if (!part) continue
    const m = /^([^[\]]*)((?:\[(?:\d+|\*)\])*)$/.exec(part)
    if (!m) {
      out.push(part)
      continue
    }
    if (m[1]) out.push(m[1])
    for (const idx of (m[2] ?? '').match(/\[(\d+|\*)\]/g) ?? []) {
      const inner = idx.slice(1, -1)
      out.push(inner === '*' ? '*' : Number(inner))
    }
  }
  return out
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

export function getAt(value: unknown, path: ValuePath): unknown {
  let cur = value
  for (const seg of path) {
    if (cur === null || typeof cur !== 'object') return undefined
    cur = (cur as Record<string | number, unknown>)[seg]
  }
  return cur
}

export function hasAt(value: unknown, path: ValuePath): boolean {
  if (!path.length) return value !== undefined
  const parent = getAt(value, path.slice(0, -1))
  return parent !== null && typeof parent === 'object' && Object.prototype.hasOwnProperty.call(parent, path[path.length - 1] as PropertyKey)
}

/** The value with `next` at `path`, copied along the path; `undefined` removes the key */
export function setAt(value: unknown, path: ValuePath, next: unknown): unknown {
  if (!path.length) return next
  const [head, ...rest] = path
  if (Array.isArray(value) && typeof head === 'number') {
    const copy = value.slice()
    copy[head] = setAt(copy[head], rest, next)
    return copy
  }
  const base = isObject(value) ? { ...value } : {}
  const child = setAt(base[head as string], rest, next)
  if (child === undefined) delete base[head as string]
  else base[head as string] = child
  return base
}

// --- Schema ---

/** A local `$ref` (`#/$defs/x`, `#/definitions/x`) resolved against the root */
export function resolveSchema(schema: unknown, root: unknown): JsonSchemaNode {
  let node = schema
  for (let i = 0; i < 16 && isObject(node) && typeof node.$ref === 'string'; i++) {
    const ref = node.$ref
    if (!ref.startsWith('#/')) break
    const target = ref
      .slice(2)
      .split('/')
      .map((s) => s.replace(/~1/g, '/').replace(/~0/g, '~'))
      .reduce<unknown>((cur, seg) => (isObject(cur) ? cur[seg] : undefined), root)
    const { $ref: _ref, ...rest } = node
    node = isObject(target) ? { ...target, ...rest } : rest
  }
  return isObject(node) ? node : {}
}

const typeOf = (schema: JsonSchemaNode): string | undefined => {
  const t = schema.type
  if (Array.isArray(t)) return t.find((x) => x !== 'null') as string | undefined
  return typeof t === 'string' ? t : undefined
}

/**
 * The values offered while typing (vanilla-yamleditor #5584): `x-suggestions`,
 * else `examples` (read as suggestions before, #5585). The input stays free.
 */
export function suggestionsOf(schema: unknown): string[] {
  if (!isObject(schema)) return []
  const list = Array.isArray(schema['x-suggestions']) ? schema['x-suggestions'] : Array.isArray(schema.examples) ? schema.examples : []
  return (list as unknown[]).filter((v) => typeof v === 'string' || typeof v === 'number').map(String)
}

/** An input's placeholder: `x-placeholder`, else the first of `examples` */
export function placeholderOf(schema: unknown): string {
  if (!isObject(schema)) return ''
  if (typeof schema['x-placeholder'] === 'string') return schema['x-placeholder']
  const first = Array.isArray(schema.examples) ? schema.examples[0] : undefined
  return typeof first === 'string' || typeof first === 'number' ? String(first) : ''
}

/** A secret: `format: password` or `writeOnly: true` */
export const isSecret = (schema: unknown): boolean => isObject(schema) && (schema.format === 'password' || schema.writeOnly === true)

/** How a property is drawn */
export type FieldKind =
  | { kind: 'secret' }
  | { kind: 'boolean' }
  | { kind: 'number'; integer: boolean; min?: number; max?: number }
  | { kind: 'enum'; options: unknown[] }
  | { kind: 'textarea' }
  | { kind: 'text'; inputType: 'text' | 'url' | 'email' | 'date' }
  | { kind: 'chips' }
  | { kind: 'object' }
  | { kind: 'raw' }

const INPUT_TYPES: Record<string, 'url' | 'email' | 'date'> = { uri: 'url', url: 'url', email: 'email', date: 'date' }

/** The field a schema node asks for; a value with no schema, or of another type, is raw */
export function fieldKind(schema: JsonSchemaNode | undefined, value?: unknown): FieldKind {
  if (!schema) return { kind: 'raw' }
  if (isSecret(schema)) return { kind: 'secret' }
  if (Array.isArray(schema.enum)) return { kind: 'enum', options: schema.enum }
  const type = typeOf(schema) ?? (isObject(schema.properties) || isObject(schema.additionalProperties) ? 'object' : undefined)
  const fits = (ok: boolean) => value === undefined || value === null || ok
  switch (type) {
    case 'boolean':
      return fits(typeof value === 'boolean') ? { kind: 'boolean' } : { kind: 'raw' }
    case 'integer':
    case 'number':
      return fits(typeof value === 'number')
        ? {
            kind: 'number',
            integer: type === 'integer',
            min: typeof schema.minimum === 'number' ? schema.minimum : undefined,
            max: typeof schema.maximum === 'number' ? schema.maximum : undefined,
          }
        : { kind: 'raw' }
    case 'string':
      if (!fits(typeof value === 'string')) return { kind: 'raw' }
      if (schema.format === 'textarea') return { kind: 'textarea' }
      return { kind: 'text', inputType: INPUT_TYPES[String(schema.format)] ?? 'text' }
    case 'array': {
      const items = isObject(schema.items) ? schema.items : {}
      const strings = typeOf(items) === 'string' && !isSecret(items)
      return strings && fits(Array.isArray(value) && value.every((v) => typeof v === 'string')) ? { kind: 'chips' } : { kind: 'raw' }
    }
    case 'object':
      return fits(isObject(value)) ? { kind: 'object' } : { kind: 'raw' }
    default:
      return { kind: 'raw' }
  }
}

/** One property of an object: its key, its schema (none: a key the schema does not list) */
export interface FieldEntry {
  key: string
  schema: JsonSchemaNode | undefined
}

/** An object's fields: the schema's properties in order, then the value's other keys */
export function fieldsOf(schema: JsonSchemaNode, value: unknown, root: unknown): FieldEntry[] {
  const props = isObject(schema.properties) ? schema.properties : {}
  const extra = schema.additionalProperties
  const out: FieldEntry[] = Object.keys(props).map((key) => ({ key, schema: resolveSchema(props[key], root) }))
  const listed = new Set(Object.keys(props))
  if (isObject(value)) {
    for (const key of Object.keys(value)) {
      if (listed.has(key)) continue
      out.push({ key, schema: isObject(extra) ? resolveSchema(extra, root) : undefined })
    }
  }
  return out
}

/** The schema node at a path of the value */
export function schemaAt(schema: unknown, root: unknown, path: ValuePath): JsonSchemaNode | undefined {
  let node: JsonSchemaNode | undefined = resolveSchema(schema, root)
  for (const seg of path) {
    if (!node) return undefined
    if (typeof seg === 'number') {
      node = isObject(node.items) ? resolveSchema(node.items, root) : undefined
      continue
    }
    const props = isObject(node.properties) ? node.properties : {}
    if (seg in props) node = resolveSchema(props[seg], root)
    else if (isObject(node.additionalProperties)) node = resolveSchema(node.additionalProperties, root)
    else return undefined
  }
  return node
}

/**
 * The secrets of a value, by its schema: every path the schema marks secret,
 * where the value has it or where a listed property would put it.
 */
export function secretPaths(schema: unknown, value: unknown, root: unknown = schema): ValuePath[] {
  const out: ValuePath[] = []
  const walk = (node: JsonSchemaNode, v: unknown, path: ValuePath, depth: number) => {
    if (depth > 32) return
    if (isSecret(node)) {
      out.push(path)
      return
    }
    if (isObject(node.items) && Array.isArray(v)) {
      const items = resolveSchema(node.items, root)
      v.forEach((item, i) => walk(items, item, [...path, i], depth + 1))
    }
    const props = isObject(node.properties) ? node.properties : {}
    for (const key of Object.keys(props)) walk(resolveSchema(props[key], root), isObject(v) ? v[key] : undefined, [...path, key], depth + 1)
    if (isObject(node.additionalProperties) && isObject(v)) {
      const extra = resolveSchema(node.additionalProperties, root)
      for (const key of Object.keys(v)) if (!(key in props)) walk(extra, v[key], [...path, key], depth + 1)
    }
  }
  walk(resolveSchema(schema, root), value, [], 0)
  return out
}

// --- Masks (vanilla-yamleditor's secretMask contract, #5644) ---

/** What a secret shows when it holds a value; null: no mask (its help shows) */
export type SecretMaskFn = (value: unknown, path: ValuePath) => string | null
export type SecretMask = 'full' | 'api' | 'none' | SecretMaskFn
/** One mask for every secret, or masks by path (`a.b`, `a.*.b`, `a[*].b`) */
export type SecretMaskOption = SecretMask | Record<string, SecretMask>

const DOTS = '••••••••'
const isEmpty = (value: unknown) => value === null || value === undefined || value === ''

/**
 * The built-in masks, each showing only what it says:
 * - `full`: the same dots for any value (the default);
 * - `api`: an API key's letter prefix (`foo-`, `sk_live_`), then the dots; no
 *   prefix, or one that would be half the value or more: the dots;
 * - `none`: no mask, the field shows its help as if empty.
 */
export const secretMasks = {
  full: (value: unknown): string | null => (isEmpty(value) ? null : DOTS),
  api: (value: unknown): string | null => {
    if (isEmpty(value)) return null
    const text = String(value)
    const prefix = /^[a-z]{1,10}[-_](?:[a-z]{1,10}[-_])?/i.exec(text)?.[0] ?? ''
    return (prefix.length * 2 <= text.length ? prefix : '') + DOTS
  },
  none: (): string | null => null,
} satisfies Record<string, SecretMaskFn>

const matches = (pattern: ValuePath, path: ValuePath) =>
  pattern.length === path.length && pattern.every((seg, i) => seg === '*' || seg === path[i])

/** The mask of a secret at a path: the exact path, then the pattern with the fewest `*`, then `full` */
export function resolveSecretMask(option: SecretMaskOption | undefined | null, path: ValuePath): SecretMaskFn {
  const fn = (mask: SecretMask | undefined | null): SecretMaskFn =>
    typeof mask === 'function' ? mask : (secretMasks as Record<string, SecretMaskFn>)[mask ?? 'full'] ?? secretMasks.full
  if (option === undefined || option === null || typeof option === 'function' || typeof option === 'string') return fn(option)
  let best: { mask: SecretMask; wild: number } | null = null
  for (const [key, mask] of Object.entries(option)) {
    const pattern = toPath(key)
    if (!matches(pattern, path)) continue
    const wild = pattern.filter((seg) => seg === '*').length
    if (!best || wild < best.wild) best = { mask, wild }
  }
  return fn(best?.mask)
}

/** A secret's mask, never throwing: an app's mask that fails shows the dots */
export function maskOf(option: SecretMaskOption | undefined | null, path: ValuePath, value: unknown): string | null {
  try {
    const out = resolveSecretMask(option, path)(value, path)
    return out === null || out === undefined ? null : String(out)
  } catch {
    return secretMasks.full(value)
  }
}

/** The text a raw face shows for a secret: its mask, else the dots (never the value) */
const rawMaskOf = (option: SecretMaskOption | undefined | null, path: ValuePath, value: unknown): string =>
  maskOf(option, path, value) ?? DOTS

/** The value for the raw face: every secret holding a value replaced by its mask */
export function maskValue(value: unknown, schema: unknown, option?: SecretMaskOption | null): unknown {
  if (!schema) return value
  let out = value
  for (const path of secretPaths(schema, value)) {
    if (!hasAt(value, path)) continue
    const v = getAt(value, path)
    if (isEmpty(v)) continue
    out = setAt(out, path, rawMaskOf(option, path, v))
  }
  return out
}

/**
 * The value back from the raw face: a secret still showing its mask keeps the
 * current secret, and so does one whose key was removed while its object
 * stays. Anything else typed there is a new secret.
 */
export function unmaskValue(next: unknown, current: unknown, schema: unknown, option?: SecretMaskOption | null): unknown {
  if (!schema) return next
  let out = next
  for (const path of secretPaths(schema, current)) {
    if (!hasAt(current, path)) continue
    const cur = getAt(current, path)
    if (isEmpty(cur)) continue
    const parent = path.slice(0, -1)
    if (!hasAt(next, path)) {
      const p = getAt(next, parent)
      if (parent.length && (p === null || typeof p !== 'object')) continue
      out = setAt(out, path, cur)
      continue
    }
    if (getAt(next, path) === rawMaskOf(option, path, cur)) out = setAt(out, path, cur)
  }
  return out
}

// --- Changes ---

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** The leaves that differ between two values (an object is walked, anything else is a leaf) */
export function changedPaths(before: unknown, after: unknown): ValuePath[] {
  const out: ValuePath[] = []
  const walk = (a: unknown, b: unknown, path: ValuePath) => {
    if (isObject(a) && isObject(b)) {
      const keys = new Set([...Object.keys(a), ...Object.keys(b)])
      for (const key of keys) walk(a[key], b[key], [...path, key])
      return
    }
    if (!same(a, b)) out.push(path)
  }
  walk(before, after, [])
  return out
}

/** Problems keyed by their path's text (`[{ path, message }]`, the path as text or segments) */
export interface FieldProblem {
  path: ValuePath | string
  message: string
}

// --- Decorations (#5671): vanilla-yamleditor's `decorations` contract ---

export type FieldDecorationSeverity = 'info' | 'warn' | 'danger' | 'success' | 'secondary'

/** An app's mark on a field, an icon after its label, by path; the YAML face shows it too */
export interface FieldDecoration {
  /** The field it marks, as text (`a.b[0]`) or segments; one missing is skipped */
  path: ValuePath | string
  /** A CSS class for an icon font (`'pi pi-github'`), or a function that makes the element */
  icon?: string | ((decoration: FieldDecoration) => HTMLElement)
  /** Shown without an icon (or after a class icon); default `'●'` without icon */
  text?: string
  /** Its colour; default 'info' */
  severity?: FieldDecorationSeverity
  /** On hover (the `title`) */
  tooltip?: string
  /** A click on it, with the field's path; the click goes no further */
  onClick?: (path: ValuePath) => void
}

export function decorationsByKey(decorations: FieldDecoration[] | null | undefined): Map<string, FieldDecoration[]> {
  const out = new Map<string, FieldDecoration[]>()
  for (const d of decorations ?? []) {
    const key = pathKey(toPath(d.path))
    out.set(key, [...(out.get(key) ?? []), d])
  }
  return out
}

export function problemsByKey(problems: FieldProblem[] | null | undefined): Map<string, string[]> {
  const out = new Map<string, string[]>()
  for (const p of problems ?? []) {
    const key = pathKey(toPath(p.path))
    out.set(key, [...(out.get(key) ?? []), p.message])
  }
  return out
}
