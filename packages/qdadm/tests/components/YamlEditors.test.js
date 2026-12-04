/**
 * YAML editors (#4303): VanillaYamlEditor binds the vanilla-yamleditor text
 * to v-model; YamlConfigEditor loads, checks, shows the diff, requires a
 * reason, saves against the revision, handles a conflict and restores from
 * the history. restYamlAdapter speaks the REST contract.
 *
 * Run: npm test
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import VanillaYamlEditor from '../../src/components/editors/yaml/VanillaYamlEditor.vue'
import YamlConfigEditor from '../../src/components/editors/yaml/YamlConfigEditor.vue'
import { restYamlAdapter, YamlConflictError, normalizeProblemPath } from '../../src/components/editors/yaml/yamlConfigAdapter'
import { I18N_INJECTION_KEY } from '../../src/i18n/useI18n'
import { I18n } from '../../src/i18n/I18n'

vi.mock('vue-router', () => ({ onBeforeRouteLeave: vi.fn() }))

// jsdom has no layout: CodeMirror measures text ranges, revealPath scrolls to the field
Range.prototype.getClientRects ??= () => []
Range.prototype.getBoundingClientRect ??= () => ({ x: 0, y: 0, width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0 })
Element.prototype.scrollIntoView ??= () => {}

const YAML = `# stores
stores:
  paris:
    enabled: true   # live
    min_stock: 3
`
const SCHEMA = {
  type: 'object',
  properties: {
    stores: {
      type: 'object',
      additionalProperties: {
        type: 'object',
        properties: { enabled: { type: 'boolean' }, min_stock: { type: 'integer', minimum: 0, title: 'Minimum stock' } },
      },
    },
  },
}

const stubs = {
  SimpleDialog: {
    props: ['visible', 'title', 'confirmDisabled', 'showConfirm'],
    emits: ['confirm', 'update:visible'],
    template: `<div v-if="visible" class="dialog" :data-title="title"><slot /><slot name="actions" />
      <button v-if="showConfirm !== false" class="confirm" :disabled="confirmDisabled" @click="$emit('confirm')">ok</button></div>`,
  },
  QdButton: { props: ['label', 'disabled'], template: '<button class="btn" :disabled="disabled">{{ label }}</button>' },
  QdMessage: { props: ['severity'], template: '<div class="msg" :data-severity="severity"><slot /></div>' },
  Textarea: { props: ['modelValue'], emits: ['update:modelValue'], template: '<textarea class="reason" :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" />' },
  PayloadDiff: { props: ['left', 'right'], template: '<pre class="diff">{{ left }}|||{{ right }}</pre>' },
}

const mounted = []
afterEach(() => {
  mounted.splice(0).forEach((w) => w.unmount())
  document.body.replaceChildren()
})

function mountConfig(adapter, props = {}) {
  const w = mount(YamlConfigEditor, { props: { adapter, ...props }, global: { stubs }, attachTo: document.body })
  mounted.push(w)
  return w
}

const button = (w, label) => w.findAll('button.btn').find((b) => b.text() === label)
const field = (w, path) => w.find(`[data-path="${path}"]`)

function makeAdapter(overrides = {}) {
  return {
    load: vi.fn(async () => ({ yaml: YAML, schema: SCHEMA, revision: 'r1' })),
    check: vi.fn(async () => []),
    save: vi.fn(async () => ({ revision: 'r2' })),
    history: vi.fn(async () => [
      { revision: 'r1', author: 'ana', date: '2026-10-20T10:00:00Z', reason: 'first', before: '', after: 'stores: {}\n' },
    ]),
    ...overrides,
  }
}

async function editMinStock(w, value) {
  const input = field(w, 'stores.paris.min_stock').find('input')
  input.element.value = value
  await input.trigger('change')
  await nextTick()
}

describe('VanillaYamlEditor (#4303)', () => {
  it('binds the text to v-model and follows outside changes', async () => {
    const model = ref(YAML)
    const w = mount(VanillaYamlEditor, {
      props: { modelValue: model.value, schema: SCHEMA, 'onUpdate:modelValue': (v) => (model.value = v) },
      attachTo: document.body,
    })
    mounted.push(w)
    await nextTick()
    expect(field(w, 'stores.paris.min_stock').find('.vye-key').text()).toBe('Minimum stock')
    await editMinStock(w, '9')
    expect(model.value).toBe(YAML.replace('min_stock: 3', 'min_stock: 9'))
    await w.setProps({ modelValue: YAML.replace('enabled: true', 'enabled: false') })
    expect(field(w, 'stores.paris.enabled').find('input').element.checked).toBe(false)
  })

  it('shows external problems on their field', async () => {
    const w = mount(VanillaYamlEditor, { props: { modelValue: YAML, problems: [{ path: ['stores', 'paris', 'enabled'], message: 'server says no' }] }, attachTo: document.body })
    mounted.push(w)
    await nextTick()
    expect(field(w, 'stores.paris.enabled').find('.vye-problem').text()).toBe('server says no')
  })

  it('modes picks the views offered; modeSwitch hides the buttons (#4414)', async () => {
    const two = mount(VanillaYamlEditor, { props: { modelValue: YAML, schema: SCHEMA, modes: ['form', 'text'] }, attachTo: document.body })
    mounted.push(two)
    await nextTick()
    expect(two.findAll('.vye-tab').filter((t) => !t.element.hidden && t.element.style.display !== 'none').map((t) => t.text())).toEqual(['Form', 'Text'])
    const none = mount(VanillaYamlEditor, { props: { modelValue: YAML, schema: SCHEMA, modeSwitch: false }, attachTo: document.body })
    mounted.push(none)
    await nextTick()
    expect(none.findAll('.vye-tab').filter((t) => !t.element.hidden && t.element.style.display !== 'none' && !t.element.closest('[hidden]'))).toHaveLength(0)
  })

  it('a text that stops parsing keeps the view; Go to the error shows the text, even outside modes, and v-model:mode follows (#4414, #5709)', async () => {
    const modes = []
    const w = mount(VanillaYamlEditor, {
      props: { modelValue: YAML, schema: SCHEMA, modes: ['form'], 'onUpdate:mode': (m) => modes.push(m) },
      attachTo: document.body,
    })
    mounted.push(w)
    await nextTick()
    await w.setProps({ modelValue: 'stores: [unclosed\n' })
    expect(modes).toEqual([])
    expect(w.find('.vye-unparsable').element.hidden).toBe(false)
    await w.find('.vye-goto-error').trigger('click')
    expect(modes.at(-1)).toBe('text')
  })

  it('value labels and deprecated keys from 0.4: titles go through the catalogue (#4398)', async () => {
    const i18n = new I18n({ defaultLocale: 'fr' })
    await i18n.bootstrap()
    i18n.addMessages('fr', { demo: { web: 'Boutique en ligne', store: 'En magasin' } })
    const schema = {
      type: 'object',
      properties: {
        channel: { title: 'Channel', oneOf: [{ const: 'web', title: 'demo.web' }, { const: 'store', title: 'demo.store' }] },
        legacy: { type: 'boolean', deprecated: true },
      },
    }
    const w = mount(VanillaYamlEditor, { props: { modelValue: 'channel: store\nlegacy: true\n', schema }, global: { provide: { [I18N_INJECTION_KEY]: i18n } }, attachTo: document.body })
    mounted.push(w)
    await nextTick()
    const select = field(w, 'channel').find('select')
    expect(select.findAll('option').map((o) => o.text())).toEqual(expect.arrayContaining(['Boutique en ligne', 'En magasin']))
    expect(select.element.value).toBeTruthy()
    expect(field(w, 'legacy').find('.vye-problem-warning').exists()).toBe(true)
  })

  it('three views in the catalogue language: form with a schema, tree without; typo warnings (#4399)', async () => {
    const i18n = new I18n({ defaultLocale: 'fr' })
    await i18n.bootstrap()
    const make = (props) => {
      const w = mount(VanillaYamlEditor, { props, global: { provide: { [I18N_INJECTION_KEY]: i18n } }, attachTo: document.body })
      mounted.push(w)
      return w
    }
    const tabs = (w) => w.findAll('.vye-tab').map((t) => t.text())
    const active = (w) => w.find('.vye-tab-active').text()

    const withSchema = make({ modelValue: YAML, schema: SCHEMA })
    await nextTick()
    expect(tabs(withSchema)).toEqual(['Texte', 'Arbre', 'Formulaire'])
    expect(active(withSchema)).toBe('Formulaire')

    const typo = make({ modelValue: 'port :: 8080\n' })
    await nextTick()
    expect(active(typo)).toBe('Arbre')
    expect(typo.find('.vye-status').text()).toBe('1 avertissement')
    expect(typo.find('.vye-problem-warning').text()).toBe('La clé est « port : » : vouliez-vous dire « port: » ?')

    const quiet = make({ modelValue: 'port :: 8080\n', lint: false })
    await nextTick()
    expect(quiet.find('.vye-status').text()).toBe('')
  })

  it("the schema's checks in the catalogue language, propertyNames from 0.16 among them (#5763)", async () => {
    const i18n = new I18n({ defaultLocale: 'fr' })
    await i18n.bootstrap()
    const schema = {
      type: 'object',
      additionalProperties: { type: 'string' },
      propertyNames: { enum: ['chronopost', 'dpd'] },
      properties: { port: { type: 'integer', minimum: 1 } },
    }
    const w = mount(VanillaYamlEditor, { props: { modelValue: 'chronopost: CH00\nzz: x\nport: 0\n', schema, modes: ['text'] }, global: { provide: { [I18N_INJECTION_KEY]: i18n } }, attachTo: document.body })
    mounted.push(w)
    await nextTick()
    const messages = w.vm.editor().status().problems.map((p) => p.message)
    expect(messages).toContain('« zz » n\'est pas un nom permis ici')
    expect(messages).toContain('Doit être ≥ 1')
  })

  it("vanilla 0.11's secret labels come from the catalogue: the set line, Replace, the text's marker (#5662)", async () => {
    const i18n = new I18n({ defaultLocale: 'fr' })
    await i18n.bootstrap()
    const secretSchema = { type: 'object', properties: { password: { type: 'string', format: 'password' } } }
    const make = (props) => {
      const w = mount(VanillaYamlEditor, { props: { modelValue: 'password: hunter2\n', schema: secretSchema, ...props }, global: { provide: { [I18N_INJECTION_KEY]: i18n } }, attachTo: document.body })
      mounted.push(w)
      return w
    }
    const form = make({ modes: ['form'] })
    await nextTick()
    expect(form.find('[data-role="secret-state"]').text()).toBe('posé')
    expect(form.find('[data-role="secret-replace"]').text()).toContain('Remplacer')
    expect(form.html()).not.toContain('hunter2')

    const text = make({ modes: ['text'] })
    await nextTick()
    expect(text.find('[data-role="secret-marker"]').attributes('title')).toBe(i18n.t('core.yamlEditor.secretText'))
    expect(i18n.t('core.yamlEditor.secretText')).toContain('Un secret')
  })

  it("vanilla 0.14's banner on a text that does not parse: the tree stays, its labels from the catalogue (#5709)", async () => {
    const i18n = new I18n({ defaultLocale: 'fr' })
    await i18n.bootstrap()
    const w = mount(VanillaYamlEditor, { props: { modelValue: 'name: a\n', mode: 'tree' }, global: { provide: { [I18N_INJECTION_KEY]: i18n } }, attachTo: document.body })
    mounted.push(w)
    await nextTick()
    await w.setProps({ modelValue: 'name: [a\n' })
    await nextTick()
    expect(w.emitted('update:mode')).toBeUndefined()
    const banner = w.find('.vye-unparsable')
    expect(banner.exists()).toBe(true)
    expect(banner.find('.vye-unparsable-text').text()).toMatch(/^Le texte ne se lit pas \(1 erreur de syntaxe\) : son dernier état valide, en lecture seule\. Ligne \d+ : /)
    expect(banner.find('.vye-goto-error').text()).toBe("Aller à l'erreur")
  })

  it("vanilla 0.15's remove button: after the value by default, before the key with removeButton; a required key says why, from the catalogue (#5726)", async () => {
    const i18n = new I18n({ defaultLocale: 'fr' })
    await i18n.bootstrap()
    const schema = { type: 'object', required: ['name'], properties: { name: { type: 'string' }, note: { type: 'string' } } }
    const w = mount(VanillaYamlEditor, { props: { modelValue: 'name: a\nnote: b\n', schema, mode: 'tree' }, global: { provide: { [I18N_INJECTION_KEY]: i18n } }, attachTo: document.body })
    mounted.push(w)
    await nextTick()
    const order = () => {
      const remove = w.find('.vye-remove').element
      const key = remove.parentElement.querySelector('.vye-key')
      return remove.compareDocumentPosition(key) & Node.DOCUMENT_POSITION_FOLLOWING ? 'before' : 'after'
    }
    // Only the optional entry has a ×
    expect(w.findAll('.vye-remove')).toHaveLength(1)
    expect(order()).toBe('after')
    expect(w.find('.vye-key-required').attributes('title')).toContain('Requis : ne peut pas être supprimé')
    await w.setProps({ removeButton: 'before' })
    await nextTick()
    expect(order()).toBe('before')
  })
})

describe('YamlConfigEditor (#4303)', () => {
  it('loads, then saves through check → diff → reason, against the revision', async () => {
    const adapter = makeAdapter()
    const saved = vi.fn()
    const w = mountConfig(adapter, { onSaved: saved })
    await flushPromises()
    expect(adapter.load).toHaveBeenCalledOnce()
    expect(button(w, 'Save…').attributes('disabled')).toBeDefined()

    await editMinStock(w, '5')
    expect(w.find('.qd-yaml-config-state').text()).toBe('Unsaved changes')
    await button(w, 'Save…').trigger('click')
    await flushPromises()
    expect(adapter.check).toHaveBeenCalledWith(YAML.replace('min_stock: 3', 'min_stock: 5'))

    const dialog = w.find('.dialog[data-title="Review the change"]')
    expect(dialog.find('.diff').text()).toContain('min_stock: 3')
    expect(dialog.find('.diff').text()).toContain('min_stock: 5')
    // A reason is required
    expect(dialog.find('button.confirm').attributes('disabled')).toBeDefined()
    await dialog.find('textarea.reason').setValue('more stock for the sale')
    await dialog.find('button.confirm').trigger('click')
    await flushPromises()

    expect(adapter.save).toHaveBeenCalledWith({ yaml: YAML.replace('min_stock: 3', 'min_stock: 5'), reason: 'more stock for the sale', revision: 'r1' })
    expect(saved).toHaveBeenCalledWith({ yaml: YAML.replace('min_stock: 3', 'min_stock: 5'), reason: 'more stock for the sale', revision: 'r2' })
    expect(w.find('.qd-yaml-config-state').text()).toBe('Up to date')
    expect(w.find('.msg').text()).toBe('Saved')
  })

  it('decorations (#5673): on their key in the editor, replaced when they change; neither the text nor dirty move', async () => {
    const onClick = vi.fn()
    const w = mountConfig(makeAdapter(), { decorations: [{ path: ['stores', 'paris', 'min_stock'], icon: 'pi pi-github', tooltip: 'PR open (1)', onClick }] })
    await flushPromises()
    const deco = w.find('[data-path="stores.paris.min_stock"] .vye-deco')
    expect(deco.exists()).toBe(true)
    expect(deco.attributes('title')).toBe('PR open (1)')
    await deco.trigger('click')
    expect(onClick).toHaveBeenCalledWith(['stores', 'paris', 'min_stock'])
    await w.setProps({ decorations: [{ path: ['stores', 'paris', 'enabled'], text: '!', severity: 'warn' }] })
    await flushPromises()
    expect(w.find('[data-path="stores.paris.min_stock"] .vye-deco').exists()).toBe(false)
    expect(w.find('[data-path="stores.paris.enabled"] .vye-deco-warn').text()).toBe('!')
    expect(w.find('.qd-yaml-config-state').text()).toBe('Up to date')
    expect(w.emitted('update:dirty')?.some(([d]) => d)).not.toBe(true)
  })

  it('suggest and completion (#5682): relayed to the editor; completion left to the lib by default', async () => {
    const suggest = vi.fn(async () => [])
    const w = mountConfig(makeAdapter(), { suggest })
    await flushPromises()
    const editor = w.findComponent({ name: 'VanillaYamlEditor' })
    expect(editor.props('suggest')).toBe(suggest)
    expect(editor.props('completion')).toBeUndefined()
    const lib = editor.vm.editor()
    const update = vi.spyOn(lib, 'updateProps')
    await w.setProps({ completion: false })
    expect(editor.props('completion')).toBe(false)
    expect(update).toHaveBeenCalledWith({ suggest, completion: false })
  })

  it('removeButton (#5726): relayed to the editor, the lib default when left out', async () => {
    const w = mountConfig(makeAdapter(), { removeButton: 'before' })
    await flushPromises()
    const editor = w.findComponent({ name: 'VanillaYamlEditor' })
    expect(editor.props('removeButton')).toBe('before')
    const update = vi.spyOn(editor.vm.editor(), 'updateProps')
    await w.setProps({ removeButton: undefined })
    expect(update).toHaveBeenCalledWith({ removeButton: 'after' })
  })

  it('the review lists the changed keys; a click goes back to the field; comments alone list none (#4412)', async () => {
    const w = mountConfig(makeAdapter())
    await flushPromises()
    await editMinStock(w, '5')
    await button(w, 'Save…').trigger('click')
    await flushPromises()
    const keys = w.findAll('.dialog[data-title="Review the change"] .qd-yaml-config-key')
    expect(keys.map((k) => k.text())).toEqual(['stores.paris.min_stock'])
    expect(w.find('.qd-yaml-config-keys').text()).toContain('Changed:')
    await keys[0].trigger('click')
    await flushPromises()
    expect(w.find('.dialog').exists()).toBe(false)

    // A comment-only edit: the diff still shows it, the key list has nothing to say
    const editor = w.findComponent(VanillaYamlEditor)
    editor.vm.$emit('update:modelValue', YAML.replace('# live', '# live, checked'))
    await flushPromises()
    await button(w, 'Save…').trigger('click')
    await flushPromises()
    expect(w.find('.dialog[data-title="Review the change"]').exists()).toBe(true)
    expect(w.find('.qd-yaml-config-keys').exists()).toBe(false)
  })

  it('more than eight changed keys: eight, then how many more (#4412)', async () => {
    const many = Array.from({ length: 11 }, (_, i) => `k${i}: 1`).join('\n') + '\n'
    const w = mountConfig(makeAdapter({ load: vi.fn(async () => ({ yaml: many, revision: 'r1' })) }))
    await flushPromises()
    w.findComponent(VanillaYamlEditor).vm.$emit('update:modelValue', many.replaceAll(': 1', ': 2'))
    await flushPromises()
    await button(w, 'Save…').trigger('click')
    await flushPromises()
    expect(w.findAll('.qd-yaml-config-key')).toHaveLength(8)
    expect(w.find('.qd-yaml-config-more').text()).toBe('+3 more')
  })

  it('server problems block the save and show on the field', async () => {
    const adapter = makeAdapter({ check: vi.fn(async () => [{ path: ['stores', 'paris', 'min_stock'], message: 'too low for Paris' }]) })
    const w = mountConfig(adapter)
    await flushPromises()
    await editMinStock(w, '1')
    await button(w, 'Save…').trigger('click')
    await flushPromises()
    expect(w.find('.dialog').exists()).toBe(false)
    expect(w.find('.msg').text()).toBe('1 problem — stores.paris.min_stock: too low for Paris')
    expect(field(w, 'stores.paris.min_stock').find('.vye-problem').text()).toBe('too low for Paris')
    expect(adapter.save).not.toHaveBeenCalled()
  })

  it('schema problems block the save too', async () => {
    const adapter = makeAdapter()
    const w = mountConfig(adapter)
    await flushPromises()
    await editMinStock(w, '-2')
    await button(w, 'Save…').trigger('click')
    await flushPromises()
    expect(w.find('.dialog').exists()).toBe(false)
    expect(w.find('.msg').text()).toBe('1 problem — stores.paris.min_stock: Must be ≥ 0')
  })

  it('a conflict shows both versions; keep mine saves over their revision', async () => {
    const theirs = YAML.replace('enabled: true', 'enabled: false')
    const save = vi.fn().mockRejectedValueOnce(new YamlConflictError({ yaml: theirs, revision: 'r9' })).mockResolvedValueOnce({ revision: 'r10' })
    const w = mountConfig(makeAdapter({ save }))
    await flushPromises()
    await editMinStock(w, '5')
    await button(w, 'Save…').trigger('click')
    await flushPromises()
    await w.find('textarea.reason').setValue('why')
    await w.find('button.confirm').trigger('click')
    await flushPromises()

    const conflict = w.find('.dialog[data-title="Changed meanwhile"]')
    expect(conflict.find('.diff').text()).toContain('enabled: false')
    // What they changed, from the version I loaded (#4412)
    expect(conflict.findAll('.qd-yaml-config-key').map((k) => k.text())).toEqual(['stores.paris.enabled'])
    await button(w, 'Keep mine and save over it').trigger('click')
    await flushPromises()
    // Over their version, mine changes both keys
    expect(w.findAll('.dialog[data-title="Review the change"] .qd-yaml-config-key').map((k) => k.text()).sort()).toEqual(['stores.paris.enabled', 'stores.paris.min_stock'])
    await w.find('textarea.reason').setValue('why again')
    await w.find('button.confirm').trigger('click')
    await flushPromises()
    expect(save.mock.calls[1][0].revision).toBe('r9')
  })

  it('loads a version from the history, to be saved again', async () => {
    const adapter = makeAdapter()
    const w = mountConfig(adapter)
    await flushPromises()
    await button(w, 'History').trigger('click')
    await flushPromises()
    expect(w.find('.qd-yaml-history-entry').text()).toContain('first')
    expect(w.find('.qd-yaml-history-entry').text()).toContain('ana')
    await button(w, 'Load this version').trigger('click')
    await flushPromises()
    expect(w.find('.qd-yaml-config-state').text()).toBe('Unsaved changes')
    expect(w.find('.msg').text()).toContain('r1')
  })

  it('read only from the server: no save, no check', async () => {
    const w = mountConfig(makeAdapter({ load: vi.fn(async () => ({ yaml: YAML, readOnly: true })) }))
    await flushPromises()
    expect(button(w, 'Save…')).toBeUndefined()
    expect(button(w, 'Check')).toBeUndefined()
    expect(w.find('.qd-yaml-config-state').text()).toBe('Read only')
  })
})

describe('restYamlAdapter (#4303)', () => {
  const json = (status, body) => ({ ok: status < 400, status, statusText: '', text: async () => JSON.stringify(body) })

  it('speaks the contract, with ?path=', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(json(200, { yaml: 'a: 1\n', revision: 3 }))
      .mockResolvedValueOnce(json(200, { problems: [{ path: 'a.b[0]', message: 'no' }] }))
      .mockResolvedValueOnce(json(200, { revision: 4 }))
      .mockResolvedValueOnce(json(200, [{ revision: 3, after: 'a: 1\n' }]))
    const adapter = restYamlAdapter('/api/conf/', { fetch, path: ['filters', 'paris'] })
    expect(await adapter.load()).toEqual({ yaml: 'a: 1\n', revision: 3, schema: undefined, readOnly: undefined })
    expect(await adapter.check('a: 2\n')).toEqual([{ path: ['a', 'b', 0], message: 'no', severity: 'error' }])
    expect(await adapter.save({ yaml: 'a: 2\n', reason: 'r', revision: 3 })).toEqual({ revision: 4 })
    expect((await adapter.history())[0].revision).toBe(3)
    expect(fetch.mock.calls.map(([url, init]) => `${init?.method ?? 'GET'} ${url}`)).toEqual([
      'GET /api/conf?path=filters.paris',
      'POST /api/conf/check?path=filters.paris',
      'PUT /api/conf?path=filters.paris',
      'GET /api/conf/history?path=filters.paris',
    ])
    expect(JSON.parse(fetch.mock.calls[2][1].body)).toEqual({ yaml: 'a: 2\n', reason: 'r', revision: 3 })
  })

  it('turns a 409 into a YamlConflictError carrying the server version', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(json(409, { yaml: 'b: 1\n', revision: 9 }))
    const err = await restYamlAdapter('/api/conf', { fetch }).save({ yaml: 'x', reason: 'r', revision: 1 }).catch((e) => e)
    expect(err).toBeInstanceOf(YamlConflictError)
    expect(err.current).toMatchObject({ yaml: 'b: 1\n', revision: 9 })
  })

  it('surfaces the server message on an error', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(json(403, { message: 'not allowed' }))
    await expect(restYamlAdapter('/x', { fetch }).load()).rejects.toThrow('not allowed')
  })

  it('reads problem paths in the usual shapes', () => {
    expect(normalizeProblemPath('a.b[2].c')).toEqual(['a', 'b', 2, 'c'])
    expect(normalizeProblemPath('/a/0')).toEqual(['a', 0])
    expect(normalizeProblemPath(['a', '1'])).toEqual(['a', 1])
  })
})

describe('YamlConfigEditor: the text followed, the rules view (#5581)', () => {
  const RULES = `# rules

# the purchases
- name: purchases
  when:
    all:
      - measure: { refused_ratio: ">= 20%" } # the share refused
  then:
    route: b2b
`
  const vocabulary = {
    conditions: { measure: { label: 'Measure', param: { type: 'keyedThreshold', keys: [{ value: 'refused' }, { value: 'refused_ratio', unit: '%' }] } } },
    actions: { route: { label: 'Route', param: { type: 'text' } } },
  }
  const rulesAdapter = () => makeAdapter({ load: vi.fn(async () => ({ yaml: RULES, revision: 'r1' })) })

  it('update:text after textDelay, once for a burst of edits; text exposed', async () => {
    vi.useFakeTimers()
    try {
      const onText = vi.fn()
      const w = mountConfig(makeAdapter(), { textDelay: 300, 'onUpdate:text': onText })
      await flushPromises()
      const editor = w.findComponent(VanillaYamlEditor)
      editor.vm.$emit('update:modelValue', YAML.replace('min_stock: 3', 'min_stock: 4'))
      await nextTick()
      vi.advanceTimersByTime(200)
      editor.vm.$emit('update:modelValue', YAML.replace('min_stock: 3', 'min_stock: 5'))
      await nextTick()
      vi.advanceTimersByTime(299)
      expect(onText).not.toHaveBeenCalledWith(expect.stringContaining('min_stock: 4'))
      vi.advanceTimersByTime(1)
      expect(onText).toHaveBeenLastCalledWith(YAML.replace('min_stock: 3', 'min_stock: 5'))
      expect(onText.mock.calls.filter(([t]) => t.includes('min_stock: 4'))).toHaveLength(0)
      expect(w.vm.text).toBe(YAML.replace('min_stock: 3', 'min_stock: 5'))
    } finally {
      vi.useRealTimers()
    }
  })

  it('rules: a Rules view that edits the document, its comments kept', async () => {
    const onText = vi.fn()
    const w = mountConfig(rulesAdapter(), { rules: { vocabulary }, textDelay: 0, 'onUpdate:text': onText })
    await flushPromises()
    await nextTick()
    expect(w.find('[data-yaml-view="rules"]').exists()).toBe(true)
    expect(w.findAll('[data-rule-name]').map((i) => i.element.value)).toEqual(['purchases'])
    const value = w.find('[data-rule="0"] [data-keyed-value]')
    value.element.value = '35'
    await value.trigger('change')
    await flushPromises()
    await new Promise((r) => setTimeout(r, 5))
    expect(w.vm.text).toContain('refused_ratio: ">= 35%" } # the share refused')
    expect(w.vm.text.startsWith('# rules\n')).toBe(true)
    expect(onText).toHaveBeenLastCalledWith(w.vm.text)
  })
})

describe('YamlConfigEditor: the builder view (#5587)', () => {
  it('builder: a Builder view from the loaded schema, shown first; the editor a click away', async () => {
    const schema = { type: 'object', properties: { items: { type: 'array', title: 'Items', items: { type: 'object', 'x-title': 'name', properties: { name: { type: 'string' }, note: { type: 'string' } } } } } }
    const yaml = '# head\nitems:\n  - name: one # first\n'
    const w = mountConfig(makeAdapter({ load: vi.fn(async () => ({ yaml, schema, revision: 'r1' })) }), { builder: true, textDelay: 0 })
    await flushPromises()
    await nextTick()
    expect(w.find('[data-yaml-view="builder"]').exists()).toBe(true)
    expect(w.find('.qd-schema-builder [data-item-title]').element.value).toBe('one')
    const title = w.find('[data-item-title]')
    title.element.value = 'uno'
    await title.trigger('change')
    await flushPromises()
    expect(w.vm.text).toBe('# head\nitems:\n  - name: uno # first\n')
  })

  it('no schema loaded: no Builder view', async () => {
    const w = mountConfig(makeAdapter({ load: vi.fn(async () => ({ yaml: 'a: 1\n', revision: 'r1' })) }), { builder: true })
    await flushPromises()
    expect(w.find('[data-yaml-view="builder"]').exists()).toBe(false)
  })
})
