/**
 * An icon-only row action is named for screen readers and tests (#5323).
 *
 * Run: npm test
 */
import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ActionButtons from '../../src/components/lists/ActionButtons.vue'

describe('ActionButtons (#5323)', () => {
  it('gives each button its accessible name, the tooltip by default', () => {
    const wrapper = mount(ActionButtons, {
      props: {
        actions: [
          { name: 'delete', icon: 'pi pi-trash', tooltip: 'Supprimer', ariaLabel: 'Supprimer', severity: 'danger', handler: () => {} },
          { name: 'legacy', icon: 'pi pi-eye', tooltip: 'Voir', severity: 'secondary', handler: () => {} },
        ],
      },
      global: { directives: { tooltip: {} } },
    })
    expect(wrapper.findAll('button').map((b) => b.attributes('aria-label'))).toEqual(['Supprimer', 'Voir'])
  })
  it('a native button per action with the Button classes, no component per button (#5753)', async () => {
    const edit = vi.fn()
    const wrapper = mount(ActionButtons, {
      props: {
        actions: [
          { name: 'edit', icon: 'pi pi-pencil', tooltip: 'Edit', severity: 'info', handler: edit },
          { name: 'lock', icon: 'pi pi-lock', tooltip: 'Locked', severity: 'secondary', handler: () => {}, isDisabled: true },
        ],
      },
      global: { directives: { tooltip: {} } },
    })
    const [b1, b2] = wrapper.findAll('button')
    expect(b1.classes()).toEqual(expect.arrayContaining(['p-button', 'p-component', 'p-button-icon-only', 'p-button-rounded', 'p-button-text', 'p-button-info']))
    expect(b1.attributes('type')).toBe('button')
    expect(b1.find('.p-button-icon.pi.pi-pencil').exists()).toBe(true)
    await b1.trigger('click')
    expect(edit).toHaveBeenCalledTimes(1)
    expect(b2.attributes('disabled')).toBeDefined()
    expect(wrapper.findAllComponents({ name: 'Button' }).length).toBe(0)
  })
})
