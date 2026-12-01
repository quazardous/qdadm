/**
 * Secrets in YamlConfigEditor (#5649), on vanilla-yamleditor 0.9: the options
 * passed to the editor, the three diffs masked, the builder's secret field.
 *
 * Run: npm test
 */
import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import { maskSecrets } from '@quazardous/vanilla-yamleditor'
import QdSchemaBuilder from '../../src/components/editors/yaml/schema/QdSchemaBuilder.vue'
import { fieldKind } from '../../src/components/editors/yaml/schema/schemaModel'

const SCHEMA = {
  type: 'object',
  properties: {
    stores: {
      title: 'Stores',
      type: 'array',
      items: {
        type: 'object',
        'x-title': 'name',
        properties: {
          name: { type: 'string' },
          password: { type: 'string', format: 'password', 'x-placeholder': 'Unchanged if empty' },
          token: { type: 'string', writeOnly: true },
        },
      },
    },
  },
}
const YAML = `stores:
  - name: paris # the flagship
    password: hunter2-long
    token: sk_live_8f2a9c71
`

describe('secrets in the builder (#5649)', () => {
  it('a secret property is a secret field', () => {
    expect(fieldKind(SCHEMA.properties.stores.items.properties.password, SCHEMA)).toEqual({ kind: 'secret' })
    expect(fieldKind(SCHEMA.properties.stores.items.properties.token, SCHEMA)).toEqual({ kind: 'secret' })
  })

  const mountBuilder = (props = {}) => {
    const w = mount(QdSchemaBuilder, {
      props: { modelValue: YAML, schema: SCHEMA, 'onUpdate:modelValue': (v) => w.setProps({ modelValue: v }), ...props },
      global: { plugins: [PrimeVue] },
    })
    return w
  }

  it('masked and empty, its mask as placeholder, never its value in the page', async () => {
    const w = mountBuilder({ secretMask: { 'stores[*].token': 'api' } })
    await flushPromises()
    const pw = w.find('[data-field="password"] input')
    expect(pw.element.value).toBe('')
    expect(pw.attributes('type')).toBe('password')
    expect(pw.attributes('placeholder')).toBe('••••••••')
    expect(w.find('[data-field="token"] input').attributes('placeholder')).toBe('sk_live_••••••••')
    expect(w.find('[data-field="password"]').text()).toContain('Unchanged if empty')
    expect(w.html()).not.toContain('hunter2')
    expect(w.html()).not.toContain('8f2a9c71')
  })

  it('typed, a patch of the text, comments kept; emptied, the value back', async () => {
    const w = mountBuilder()
    await flushPromises()
    const pw = w.find('[data-field="password"] input')
    await pw.setValue('n3w')
    expect(w.props('modelValue')).toContain('password: n3w')
    expect(w.props('modelValue')).toContain('# the flagship')
    await pw.setValue('')
    expect(w.props('modelValue')).toContain('password: hunter2-long')
  })

  it('revealed in its field only, on the app\'s terms; the event has the path only', async () => {
    const revealSecret = vi.fn(async () => 'hunter2-long')
    const w = mountBuilder({ canReveal: true, revealSecret })
    await flushPromises()
    await w.find('[data-field="password"] [data-eye="reveal"]').trigger('click')
    await flushPromises()
    expect(revealSecret).toHaveBeenCalledWith(['stores', 0, 'password'])
    const pw = w.find('[data-field="password"] input')
    expect(pw.element.value).toBe('hunter2-long')
    expect(pw.attributes('readonly')).toBeDefined()
    expect(w.emitted('secret-revealed')).toEqual([[['stores', 0, 'password']]])
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('no eye to reveal without canReveal', async () => {
    const w = mountBuilder({ revealSecret: async () => 'x' })
    await flushPromises()
    expect(w.find('[data-eye="reveal"]').exists()).toBe(false)
  })
})

describe('the diffs masked (#5649)', () => {
  it("maskSecrets hides both sides, marks a change, keeps comments: what YamlConfigEditor's diffs show", () => {
    const after = YAML.replace('hunter2-long', 'other-pass')
    const { original, modified } = maskSecrets(YAML, after, { schema: SCHEMA, hidden: 'H', changed: 'C' })
    expect(original).not.toContain('hunter2')
    expect(modified).not.toContain('other-pass')
    expect(original).toContain('password: H')
    expect(modified).toContain('password: C')
    expect(modified).toContain('token: H')
    expect(modified).toContain('# the flagship')
  })
})
