/**
 * What QdSchemaForm's parts share (#5645): the value and its updates, the
 * marks (changes, problems), the masks and the reveal state, the app's slots.
 */
import { defineComponent, inject, provide, type InjectionKey, type PropType, type Slot, type Slots } from 'vue'
import type { FieldDecoration, FieldSuggestFn, ValuePath } from './schemaForm'

export interface SchemaFormContext {
  root: () => unknown
  value: () => unknown
  update: (path: ValuePath, next: unknown) => void
  readOnly: () => boolean
  /** The problems' messages, by path text */
  problems: () => Map<string, string[]>
  /** The changed leaves' path texts; empty without `original` */
  changed: () => Set<string>
  /** The loaded value at a path (`original`), for a secret's « modified » mark */
  originalAt: (path: ValuePath) => unknown
  hasOriginal: () => boolean
  /** The app's decorations, by path text (#5671) */
  decorations: () => Map<string, FieldDecoration[]>
  /** The app's source for `x-suggest` fields (#5682); null: none */
  suggest: () => FieldSuggestFn | null
  /** A secret's mask; null: none */
  mask: (path: ValuePath, value: unknown) => string | null
  canReveal: () => boolean
  /** The revealed values, by path text: shown in their field, never in the value */
  revealed: () => Record<string, string>
  reveal: (path: ValuePath) => Promise<void>
  hide: (path: ValuePath) => void
  pending: () => Set<string>
  openDepth: () => number
  /** A field's input id */
  id: (path: ValuePath) => string
  slots: Slots
  t: (key: string, fallback: string, params?: Record<string, unknown>) => string
}

const KEY: InjectionKey<SchemaFormContext> = Symbol('qd-schema-form')
export const provideSchemaForm = (ctx: SchemaFormContext): void => provide(KEY, ctx)
export function useSchemaForm(): SchemaFormContext {
  const ctx = inject(KEY, null)
  if (!ctx) throw new Error('QdSchemaForm parts are drawn inside QdSchemaForm')
  return ctx
}

/** Draws an app's slot with its scope */
export const SlotOutlet = defineComponent({
  name: 'QdSlotOutlet',
  props: {
    fn: { type: Function as PropType<Slot>, required: true },
    scope: { type: Object as PropType<Record<string, unknown>>, default: () => ({}) },
  },
  setup(props) {
    return () => props.fn(props.scope)
  },
})
