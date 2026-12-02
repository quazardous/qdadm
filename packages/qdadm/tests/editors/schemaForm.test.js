/**
 * The form drawn from a schema (#5645): fields by type, groups that fold,
 * secrets masked (vanilla-yamleditor's secretMask contract), kept out of the
 * raw face and revealed only into their field; changes and problems marked.
 *
 * Run: npm test
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import PrimeVue from 'primevue/config'
import QdSchemaForm from '../../src/components/editors/structured/QdSchemaForm.vue'
import StructuredField from '../../src/components/editors/structured/StructuredField.vue'
import { registerStructuredFace } from '../../src/components/editors/structured/faces'
import {
  changedPaths,
  fieldKind,
  maskValue,
  mergeSuggestions,
  pathKey,
  resolveSecretMask,
  secretMasks,
  secretPaths,
  suggestSourceOf,
  toPath,
  unmaskValue,
} from '../../src/components/editors/structured/schemaForm'

// jsdom has no matchMedia: PrimeVue's Select asks it
window.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })

// Nor ResizeObserver: Textarea's autoResize
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} }

const SCHEMA = {
  type: 'object',
  $defs: { secret: { type: 'string', format: 'password' } },
  properties: {
    name: { type: 'string', title: 'Name', description: 'Shown to customers' },
    channel: { type: 'string', 'x-suggestions': ['market.amazon', 'supplier.*'], examples: ['supplier.price'] },
    debug: { type: 'boolean' },
    timeout: { type: 'integer', minimum: 1, 'x-label': 'seconds' },
    level: { enum: ['info', 'warn'] },
    url: { type: 'string', format: 'uri' },
    notes: { type: 'string', format: 'textarea' },
    tags: { type: 'array', items: { type: 'string' } },
    carrier: {
      type: 'object',
      additionalProperties: {
        type: 'object',
        properties: {
          login: { type: 'string' },
          password: { $ref: '#/$defs/secret', description: 'The carrier password', 'x-placeholder': 'Set on 2026-11-20; unchanged if empty' },
          api_key: { type: 'string', writeOnly: true },
        },
      },
    },
  },
}

const VALUE = {
  name: 'shop',
  debug: false,
  timeout: 30,
  level: 'info',
  url: 'https://x.test',
  notes: 'a\nb',
  tags: ['a', 'b'],
  carrier: { dhl: { login: 'me', password: 'hunter2-long', api_key: 'sk_live_8f2a9c71' } },
  extra: { any: 1 },
}

describe('schemaForm model (#5645)', () => {
  it('suggestions (#5682): merged in order, each value once as text, the first kept; a label kept; objects dropped', () => {
    expect(mergeSuggestions(['a', 1, true], ['1', { value: 'b', label: 'Bee' }, { value: 'a', label: 'A' }, null, { x: 1 }, ['c']])).toEqual([
      { text: 'a' },
      { text: '1' },
      { text: 'true' },
      { text: 'b', label: 'Bee' },
    ])
    expect(suggestSourceOf({ type: 'string', 'x-suggest': 'channels' })).toBe('channels')
    expect(suggestSourceOf({ type: 'string', 'x-suggest': '' })).toBe(null)
    expect(suggestSourceOf(undefined)).toBe(null)
  })

  it('paths as text and back', () => {
    expect(pathKey(['a', 'b', 0, 'c'])).toBe('a.b[0].c')
    expect(toPath('a.b[0].c')).toEqual(['a', 'b', 0, 'c'])
    expect(toPath('a.*.b')).toEqual(['a', '*', 'b'])
    expect(toPath('hooks[*].secret')).toEqual(['hooks', '*', 'secret'])
  })

  it('the field each type asks for; a value of another type is raw', () => {
    expect(fieldKind({ type: 'boolean' }).kind).toBe('boolean')
    expect(fieldKind({ type: 'integer', minimum: 1 })).toEqual({ kind: 'number', integer: true, min: 1, max: undefined })
    expect(fieldKind({ enum: ['a'] }).kind).toBe('enum')
    expect(fieldKind({ type: 'string', format: 'email' })).toEqual({ kind: 'text', inputType: 'email' })
    expect(fieldKind({ type: 'string', format: 'textarea' }).kind).toBe('textarea')
    expect(fieldKind({ type: 'array', items: { type: 'string' } }).kind).toBe('chips')
    expect(fieldKind({ type: 'string', format: 'password' }).kind).toBe('secret')
    expect(fieldKind({ type: 'string', writeOnly: true }).kind).toBe('secret')
    expect(fieldKind({ type: 'boolean' }, 'yes').kind).toBe('raw')
    expect(fieldKind(undefined).kind).toBe('raw')
  })

  it('the secrets: through $ref and additionalProperties', () => {
    expect(secretPaths(SCHEMA, VALUE).map(pathKey)).toEqual(['carrier.dhl.password', 'carrier.dhl.api_key'])
  })

  it("the masks follow vanilla-yamleditor's contract", () => {
    expect(secretMasks.full('x')).toBe('••••••••')
    expect(secretMasks.full('')).toBe(null)
    expect(secretMasks.api('sk_live_8f2a9c71')).toBe('sk_live_••••••••')
    expect(secretMasks.api('foo-1234567')).toBe('foo-••••••••')
    expect(secretMasks.api('abc_d')).toBe('••••••••')
    expect(secretMasks.none('x')).toBe(null)
    const by = { 'carrier.*.api_key': 'api', 'carrier.dhl.api_key': 'none' }
    expect(resolveSecretMask(by, ['carrier', 'dhl', 'api_key'])('k', [])).toBe(null)
    expect(resolveSecretMask(by, ['carrier', 'ups', 'api_key'])('sk_live_8f2a9c71', [])).toBe('sk_live_••••••••')
    expect(resolveSecretMask(by, ['other'])('x', [])).toBe('••••••••')
  })

  it('the raw face shows masks; a mask kept keeps the secret, a key removed comes back, a new value is new', () => {
    const mask = { 'carrier.*.api_key': 'api' }
    const raw = maskValue(VALUE, SCHEMA, mask)
    expect(raw.carrier.dhl).toEqual({ login: 'me', password: '••••••••', api_key: 'sk_live_••••••••' })
    expect(JSON.stringify(raw)).not.toContain('hunter2')
    // none: still never the value
    expect(maskValue(VALUE, SCHEMA, 'none').carrier.dhl.password).toBe('••••••••')

    expect(unmaskValue(raw, VALUE, SCHEMA, mask)).toEqual(VALUE)
    const { password: _p, ...noPassword } = raw.carrier.dhl
    expect(unmaskValue({ ...raw, carrier: { dhl: noPassword } }, VALUE, SCHEMA, mask).carrier.dhl.password).toBe('hunter2-long')
    const typed = { ...raw, carrier: { dhl: { ...raw.carrier.dhl, password: 'new-one' } } }
    expect(unmaskValue(typed, VALUE, SCHEMA, mask).carrier.dhl).toEqual({ login: 'me', password: 'new-one', api_key: 'sk_live_8f2a9c71' })
    // The whole group removed: its secrets go with it
    const { carrier: _c, ...noCarrier } = raw
    expect(unmaskValue(noCarrier, VALUE, SCHEMA, mask).carrier).toBeUndefined()
  })

  it('the changed leaves', () => {
    const after = { ...VALUE, timeout: 60, carrier: { dhl: { ...VALUE.carrier.dhl, password: 'x' } } }
    expect(changedPaths(VALUE, after).map(pathKey)).toEqual(['timeout', 'carrier.dhl.password'])
  })
})

describe('QdSchemaForm (#5645)', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  const mountForm = (props = {}, slots = {}) => {
    const wrapper = mount(QdSchemaForm, {
      props: { modelValue: VALUE, schema: SCHEMA, 'onUpdate:modelValue': (v) => wrapper.setProps({ modelValue: v }), ...props },
      slots,
      global: { plugins: [PrimeVue] },
    })
    return wrapper
  }

  it('one field per property, by its type; a nested object a group; an unknown key raw', () => {
    const w = mountForm()
    const kind = (p) => w.find(`[data-path="${p}"]`).attributes('data-kind')
    expect(kind('name')).toBe('text')
    expect(kind('debug')).toBe('boolean')
    expect(kind('timeout')).toBe('number')
    expect(kind('level')).toBe('enum')
    expect(kind('notes')).toBe('textarea')
    expect(kind('tags')).toBe('chips')
    expect(kind('extra')).toBe('raw')
    expect(kind('carrier.dhl.password')).toBe('secret')
    expect(w.find('details[data-path="carrier.dhl"]').exists()).toBe(true)
    expect(w.find('[data-path="url"] input').attributes('type')).toBe('url')
    expect(w.find('[data-path="name"] label').text()).toBe('Name')
    expect(w.find('[data-path="name"]').text()).toContain('Shown to customers')
    expect(w.find('[data-path="timeout"]').text()).toContain('seconds')
  })

  it('a set secret shows as a value (#5657): a lock, its mask, « set », no input; never its value in the page', () => {
    const w = mountForm({ secretMask: { 'carrier.*.api_key': 'api' } })
    const pw = w.find('[data-path="carrier.dhl.password"]')
    expect(pw.find('[data-secret-value]').exists()).toBe(true)
    expect(pw.find('[data-secret-mask]').text()).toBe('••••••••')
    expect(pw.find('input').exists()).toBe(false)
    expect(pw.text()).toContain('set')
    expect(w.find('[data-path="carrier.dhl.api_key"] [data-secret-mask]').text()).toBe('sk_live_••••••••')
    expect(w.html()).not.toContain('hunter2')
    expect(w.html()).not.toContain('8f2a9c71')
  })

  it('« Replace » opens a masked, empty input: typed, a new secret; emptied, the old one; « Cancel » closes it', async () => {
    const w = mountForm()
    await w.find('[data-path="carrier.dhl.password"] [data-secret-replace]').trigger('click')
    const pw = w.find('[data-path="carrier.dhl.password"] input')
    expect(pw.element.value).toBe('')
    expect(pw.attributes('type')).toBe('password')
    expect(pw.attributes('autocomplete')).toBe('new-password')
    expect(pw.attributes('placeholder')).toBe('New value (unchanged if empty)')
    await pw.setValue('n3w')
    expect(w.props('modelValue').carrier.dhl.password).toBe('n3w')
    expect(w.find('[data-path="carrier.dhl.password"] [data-secret-replaced]').exists()).toBe(true)
    await pw.setValue('')
    expect(w.props('modelValue').carrier.dhl.password).toBe('hunter2-long')
    await w.find('[data-path="carrier.dhl.password"] input').setValue('again')
    await w.find('[data-path="carrier.dhl.password"] [data-secret-cancel]').trigger('click')
    expect(w.props('modelValue').carrier.dhl.password).toBe('hunter2-long')
    expect(w.find('[data-path="carrier.dhl.password"] [data-secret-value]').exists()).toBe(true)
  })

  it('reveal one: in its field only, read-only, hidden after the timeout; the event has no value', async () => {
    const revealSecret = vi.fn(async () => 'hunter2-long')
    const w = mountForm({ canReveal: true, revealSecret, revealTimeout: 1000 })
    await w.find('[data-path="carrier.dhl.password"] [data-eye="reveal"]').trigger('click')
    await flushPromises()
    expect(revealSecret).toHaveBeenCalledWith(['carrier', 'dhl', 'password'])
    expect(w.find('[data-path="carrier.dhl.password"] [data-secret-shown]').text()).toBe('hunter2-long')
    expect(w.find('[data-path="carrier.dhl.password"] input').exists()).toBe(false)
    expect(w.emitted('reveal')).toEqual([[{ paths: ['carrier.dhl.password'] }]])
    expect(w.emitted('update:modelValue')).toBeUndefined()
    vi.advanceTimersByTime(1000)
    await nextTick()
    expect(w.find('[data-path="carrier.dhl.password"] [data-secret-shown]').exists()).toBe(false)
    expect(w.find('[data-path="carrier.dhl.password"] [data-secret-mask]').exists()).toBe(true)
  })

  it('no eye to reveal without canReveal; reveal all only when asked', async () => {
    expect(mountForm().find('[data-eye="reveal"]').exists()).toBe(false)
    expect(mountForm({ canReveal: true, revealSecret: async () => 'x' }).find('[data-reveal-all]').exists()).toBe(false)
    const revealSecrets = vi.fn(async (paths) => Object.fromEntries(paths.map((p) => [pathKey(p), `v:${pathKey(p)}`])))
    const w = mountForm({ canReveal: true, revealSecrets, revealAll: true })
    await w.find('[data-reveal-all]').trigger('click')
    await flushPromises()
    expect(revealSecrets).toHaveBeenCalledTimes(1)
    expect(w.find('[data-path="carrier.dhl.api_key"] [data-secret-shown]').text()).toBe('v:carrier.dhl.api_key')
    expect(w.emitted('reveal')[0][0].paths).toEqual(['carrier.dhl.password', 'carrier.dhl.api_key'])
    await w.find('[data-reveal-all]').trigger('click')
    expect(w.find('[data-path="carrier.dhl.api_key"] [data-secret-shown]').exists()).toBe(false)
  })

  it('marks what differs from original, a secret by its masks; emits the changed paths', async () => {
    const w = mountForm({ original: VALUE, secretMask: 'api' })
    await w.find('[data-path="name"] input').setValue('shop2')
    await w.find('[data-path="carrier.dhl.api_key"] [data-secret-replace]').trigger('click')
    await w.find('[data-path="carrier.dhl.api_key"] input').setValue('sk_test_00000000000')
    expect(w.find('[data-path="name"]').attributes('data-changed')).toBeDefined()
    expect(w.find('[data-path="timeout"]').attributes('data-changed')).toBeUndefined()
    const mark = w.find('[data-path="carrier.dhl.api_key"] [data-changed-mark]').text()
    expect(mark).toContain('sk_live_•••••••• → sk_test_••••••••')
    expect(w.emitted('changed').at(-1)[0]).toEqual(['name', 'carrier.dhl.api_key'])
  })

  it('problems under their field, the others above; a group holding one opens', () => {
    const w = mountForm({ openDepth: 0, problems: [{ path: 'carrier.dhl.login', message: 'Unknown login' }, { path: 'nowhere.x', message: 'Lost' }] })
    expect(w.find('[data-path="carrier.dhl.login"] [data-problem]').text()).toBe('Unknown login')
    expect(w.find('[data-loose-problems]').text()).toContain('Lost')
    expect(w.find('details[data-path="carrier"]').attributes('open')).toBeDefined()
    expect(w.find('details[data-path="carrier.dhl"]').attributes('open')).toBeDefined()
  })

  it("vanilla-yamleditor's keywords (#5646): x-suggestions a datalist, examples[0] the placeholder, a secret's help x-placeholder", () => {
    const w = mountForm({ modelValue: { ...VALUE, carrier: { dhl: { login: 'me', password: '' } } } })
    const input = w.find('[data-path="channel"] input')
    expect(input.attributes('placeholder')).toBe('supplier.price')
    const list = w.find(`datalist#${input.attributes('list')}`)
    expect(list.findAll('option').map((o) => o.attributes('value'))).toEqual(['market.amazon', 'supplier.*'])
    // An empty secret: its x-placeholder, not its description
    expect(w.find('[data-path="carrier.dhl.password"] input').attributes('placeholder')).toBe('Set on 2026-11-20; unchanged if empty')
    // A set one: the mask, its x-placeholder under it
    const set = mountForm()
    expect(set.find('[data-path="carrier.dhl.password"]').text()).toContain('Set on 2026-11-20; unchanged if empty')
  })

  it('the app replaces a field, or adds under it', () => {
    const w = mountForm({}, {
      'field-name': '<template #field-name="{ value, path }"><b class="mine">{{ value }} @ {{ path.join(\'.\') }}</b></template>',
      'field-extra-carrier.dhl.password': '<i class="expires">expires 2027-01-01</i>',
    })
    expect(w.find('.mine').text()).toBe('shop @ name')
    expect(w.find('[data-path="carrier.dhl.password"] .expires').exists()).toBe(true)
  })

  it('decorations (#5671): after the label, by path; a tooltip; a click with the path that does not fold the group', async () => {
    const onClick = vi.fn()
    const el = () => Object.assign(document.createElement('b'), { className: 'mine', textContent: 'PR' })
    const w = mountForm({
      decorations: [
        { path: 'carrier.dhl.password', icon: 'pi pi-github', severity: 'warn', tooltip: 'PR open (1)', onClick },
        { path: ['carrier', 'dhl'], text: '2' },
        { path: 'name', icon: el },
        { path: 'nowhere', text: 'x' },
      ],
    })
    await nextTick()
    const deco = w.find('[data-path="carrier.dhl.password"] .qd-schema-form-head [data-decoration]')
    expect(deco.element.tagName).toBe('BUTTON')
    expect(deco.attributes('title')).toBe('PR open (1)')
    expect(deco.classes()).toContain('qd-field-deco-warn')
    expect(deco.find('i.pi.pi-github').exists()).toBe(true)
    const group = w.find('details[data-path="carrier.dhl"]')
    const open = group.element.open
    const gdeco = group.find('summary [data-decoration]')
    expect(gdeco.element.tagName).toBe('SPAN')
    expect(gdeco.text()).toBe('2')
    expect(gdeco.classes()).toContain('qd-field-deco-info')
    await deco.trigger('click')
    expect(onClick).toHaveBeenCalledWith(['carrier', 'dhl', 'password'])
    expect(group.element.open).toBe(open)
    expect(w.find('[data-path="name"] [data-decoration] .mine').text()).toBe('PR')
    expect(w.findAll('[data-decoration]')).toHaveLength(3)
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  describe('suggestions (#5682)', () => {
    const SUGGEST_SCHEMA = {
      type: 'object',
      properties: {
        channel: { type: 'string' },
        warehouse: { type: 'string', 'x-suggest': 'warehouses', 'x-suggestions': ['paris', 'lyon'] },
        sample: { type: 'string', 'x-suggest': 'warehouses', examples: ['ex'] },
        lone: { type: 'string', 'x-suggest': 'warehouses' },
      },
    }
    const options = (w, key) => w.findAll(`[data-path="${key}"] datalist option`).map((o) => [o.attributes('value'), o.attributes('label') ?? null])
    const input = (w, key) => w.find(`[data-path="${key}"] input`)

    it('on focus, the app is asked at once: source, path, prefix, the whole value; its answer after the schema list, each value once', async () => {
      const suggest = vi.fn(async () => ['lyon', { value: 'nice', label: 'Nice (06)' }])
      const w = mountForm({ schema: SUGGEST_SCHEMA, modelValue: { channel: 'shop', warehouse: 'p' }, suggest })
      expect(options(w, 'warehouse')).toEqual([['paris', null], ['lyon', null]])
      await input(w, 'warehouse').trigger('focus')
      await flushPromises()
      expect(suggest).toHaveBeenCalledWith('warehouses', { path: ['warehouse'], prefix: 'p', document: { channel: 'shop', warehouse: 'p' } })
      expect(options(w, 'warehouse')).toEqual([['paris', null], ['lyon', null], ['nice', 'Nice (06)']])
    })

    it('while typing, asked after a 200 ms pause; only the last answer counts', async () => {
      const resolvers = []
      const suggest = vi.fn((source, { prefix }) => new Promise((r) => resolvers.push(() => r([`${prefix}-x`]))))
      const w = mountForm({ schema: SUGGEST_SCHEMA, modelValue: {}, suggest })
      await input(w, 'lone').setValue('a')
      await input(w, 'lone').setValue('ab')
      expect(suggest).not.toHaveBeenCalled()
      vi.advanceTimersByTime(200)
      expect(suggest).toHaveBeenCalledTimes(1)
      expect(suggest.mock.calls[0][1].prefix).toBe('ab')
      await input(w, 'lone').setValue('abc')
      vi.advanceTimersByTime(200)
      expect(suggest).toHaveBeenCalledTimes(2)
      // The later question answers first; the earlier answer, late, is dropped
      resolvers[1]()
      await flushPromises()
      resolvers[0]()
      await flushPromises()
      expect(options(w, 'lone')).toEqual([['abc-x', null]])
    })

    it('a failing source keeps the schema list and warns; examples stand when there are no x-suggestions', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const suggest = vi.fn(async () => {
        throw new Error('down')
      })
      const w = mountForm({ schema: SUGGEST_SCHEMA, modelValue: {}, suggest })
      await input(w, 'sample').trigger('focus')
      await flushPromises()
      expect(options(w, 'sample')).toEqual([['ex', null]])
      expect(warn).toHaveBeenCalled()
      warn.mockRestore()
    })

    it('without suggest, x-suggest alone offers nothing and asks no one', async () => {
      const w = mountForm({ schema: SUGGEST_SCHEMA, modelValue: {} })
      await input(w, 'lone').trigger('focus')
      await flushPromises()
      expect(options(w, 'lone')).toEqual([])
      expect(options(w, 'warehouse')).toEqual([['paris', null], ['lyon', null]])
    })
  })
})

describe('StructuredField from a schema (#5645)', () => {
  // A raw face that shows its value as JSON and sends back what it is given
  const RawFace = {
    props: ['modelValue', 'height', 'options'],
    emits: ['update:modelValue', 'invalid'],
    template: '<pre class="raw">{{ JSON.stringify(modelValue) }}</pre>',
  }
  beforeEach(() => registerStructuredFace('json', RawFace))

  const mountField = (props = {}) => {
    const w = mount(StructuredField, {
      props: { modelValue: VALUE, schema: SCHEMA, format: 'json', 'onUpdate:modelValue': (v) => w.setProps({ modelValue: v }), ...props },
      global: { plugins: [PrimeVue] },
    })
    return w
  }

  it('without a slot, the form from the schema is the structured face', () => {
    expect(mountField().find('[data-schema-form]').exists()).toBe(true)
  })

  it('the raw face never holds a secret; its masks come back as the secrets', async () => {
    const w = mountField({ defaultMode: 'raw', secretMask: { 'carrier.*.api_key': 'api' } })
    const face = w.findComponent(RawFace)
    expect(face.text()).not.toContain('hunter2')
    expect(face.props('modelValue').carrier.dhl.api_key).toBe('sk_live_••••••••')
    const edited = { ...face.props('modelValue'), name: 'renamed' }
    face.vm.$emit('update:modelValue', edited)
    await nextTick()
    expect(w.props('modelValue').name).toBe('renamed')
    expect(w.props('modelValue').carrier.dhl.password).toBe('hunter2-long')
    // The face's own value is kept: its text is not rewritten under the cursor
    expect(w.findComponent(RawFace).props('modelValue')).toBe(edited)
  })

  it('the raw face lists the problems; one opens its field', async () => {
    const w = mountField({ defaultMode: 'raw', problems: [{ path: ['carrier', 'dhl', 'login'], message: 'Unknown login' }] })
    expect(w.find('[data-raw-problems]').text()).toContain('carrier.dhl.login')
    await w.find('.raw-problem').trigger('click')
    await nextTick()
    expect(w.find('[data-path="carrier.dhl.login"]').exists()).toBe(true)
  })

  it('a face that hides secrets itself gets the real value, and sends it up as is (#5661)', async () => {
    registerStructuredFace('json', RawFace, { masksSecrets: true })
    const w = mountField({ defaultMode: 'raw' })
    const face = w.findComponent(RawFace)
    expect(face.props('modelValue').carrier.dhl.password).toBe('hunter2-long')
    const edited = { ...face.props('modelValue'), carrier: { dhl: { ...VALUE.carrier.dhl, password: 'n3w' } } }
    face.vm.$emit('update:modelValue', edited)
    await nextTick()
    expect(w.props('modelValue').carrier.dhl.password).toBe('n3w')
  })

  it('decorations (#5671): to the form; the JSON face gets none', async () => {
    const decorations = [{ path: 'name', text: 'PR' }]
    const w = mountField({ decorations })
    expect(w.findComponent(QdSchemaForm).props('decorations')).toEqual(decorations)
    expect(w.find('[data-path="name"] [data-decoration]').text()).toBe('PR')
    await w.setProps({ defaultMode: 'raw', mode: 'raw' })
    expect(w.findComponent(RawFace).attributes('decorations')).toBeUndefined()
  })

  it('suggest (#5682): to the form; the JSON face gets none', async () => {
    const suggest = vi.fn(async () => [])
    const w = mountField({ suggest })
    expect(w.findComponent(QdSchemaForm).props('suggest')).toBe(suggest)
    await w.setProps({ defaultMode: 'raw', mode: 'raw' })
    expect(w.findComponent(RawFace).attributes('suggest')).toBeUndefined()
  })

  it('emits the changed paths from either face', async () => {
    const w = mountField({ original: VALUE })
    await w.setProps({ modelValue: { ...VALUE, debug: true } })
    expect(w.emitted('changed').at(-1)[0]).toEqual(['debug'])
  })
})

describe('the YAML face with a schema (#5656)', () => {
  // jsdom has no layout: CodeMirror measures text ranges
  Range.prototype.getClientRects ??= () => []
  Range.prototype.getBoundingClientRect ??= () => ({ x: 0, y: 0, width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0 })

  const mountYaml = async (props = {}) => {
    await import('../../src/components/editors/structured/registerYaml')
    const w = mount(StructuredField, {
      props: { modelValue: VALUE, schema: SCHEMA, format: 'yaml', defaultMode: 'raw', 'onUpdate:modelValue': (v) => w.setProps({ modelValue: v }), ...props },
      global: { plugins: [PrimeVue] },
    })
    await flushPromises()
    return w
  }

  it('the schema and the secret options reach the editor; text and tree by default', async () => {
    const revealSecret = vi.fn(async () => 'hunter2-long')
    const w = await mountYaml({ canReveal: true, revealSecret, secretMask: 'api', revealTimeout: 5000 })
    const editor = w.findComponent({ name: 'VanillaYamlEditor' })
    expect(editor.props('modes')).toEqual(['text', 'tree'])
    expect(editor.props('schema')).toEqual(SCHEMA)
    expect(editor.props('canReveal')).toBe(true)
    expect(editor.props('secretMask')).toBe('api')
    expect(editor.props('revealTimeout')).toBe(5000)
    // vanilla 0.10+ hides the secrets in its text itself (#5661): the text holds the value, the page never shows it
    expect(editor.props('modelValue')).toContain('hunter2-long')
    expect(w.html()).not.toContain('hunter2')
    expect(w.html()).not.toContain('8f2a9c71')
    expect(w.findAll('.vye-secret-mask').length).toBeGreaterThan(0)
    // The editor's reveal goes up as StructuredField's, the path only, and changes nothing
    expect(await editor.props('revealSecret')(['carrier', 'dhl', 'password'])).toBe('hunter2-long')
    editor.props('onReveal')(['carrier', 'dhl', 'password'])
    expect(w.emitted('reveal')).toEqual([[{ paths: ['carrier.dhl.password'] }]])
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('rawOptions.modes chooses the views; the batch call stands in for one secret', async () => {
    const revealSecrets = vi.fn(async (paths) => ({ [pathKey(paths[0])]: 'v' }))
    const w = await mountYaml({ rawOptions: { modes: ['text', 'tree', 'form'] }, canReveal: true, revealSecrets })
    const editor = w.findComponent({ name: 'VanillaYamlEditor' })
    expect(editor.props('modes')).toEqual(['text', 'tree', 'form'])
    expect(await editor.props('revealSecret')(['carrier', 'dhl', 'api_key'])).toBe('v')
  })

  it('decorations (#5671): in every view of the editor, paths as segments; no change', async () => {
    const onClick = vi.fn()
    const w = await mountYaml({ schema: null, decorations: [{ path: 'carrier.dhl.login', icon: 'pi pi-github', tooltip: 'PR open (1)', onClick }] })
    const editor = w.findComponent({ name: 'VanillaYamlEditor' })
    expect(editor.props('decorations')).toEqual([{ path: ['carrier', 'dhl', 'login'], icon: 'pi pi-github', tooltip: 'PR open (1)', onClick }])
    await flushPromises()
    const deco = w.find('.vye-deco-gutter .vye-deco')
    expect(deco.exists()).toBe(true)
    expect(deco.attributes('title')).toBe('PR open (1)')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    await w.setProps({ decorations: [] })
    await flushPromises()
    expect(w.find('.vye-deco-gutter .vye-deco').exists()).toBe(false)
  })

  it('suggest (#5682): to the editor, for every view', async () => {
    const suggest = vi.fn(async () => [])
    const w = await mountYaml({ suggest })
    expect(w.findComponent({ name: 'VanillaYamlEditor' }).props('suggest')).toBe(suggest)
  })

  it('without a schema, the YAML face stays text only, with no secret option', async () => {
    const w = await mountYaml({ schema: null, slots: undefined })
    const editor = w.findComponent({ name: 'VanillaYamlEditor' })
    expect(editor.props('modes')).toEqual(['text'])
    expect(editor.props('canReveal')).toBe(false)
  })
})
