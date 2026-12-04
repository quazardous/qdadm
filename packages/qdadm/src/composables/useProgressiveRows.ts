/**
 * useProgressiveRows — a long list of rows drawn in lots (#5757).
 *
 * A page of 100 rows took 2 s to mount in one task, the page frozen until
 * all were drawn. Drawn in lots, the first lot shows at once and the rest
 * follow on their own, a lot per frame, until all are drawn: the page
 * answers between lots, and the
 * work as a whole grows a little: a table that draws a lot passes again on
 * the rows already drawn (PrimeVue's paginated DataTable cuts its rows anew
 * at each of its renders and hands them to every row), about a third of what
 * mounting them cost.
 *
 * Only the drawing is cut: give `shown` to what draws the rows, and keep the
 * full rows for whatever reads them (the selection, a select-all, an export).
 *
 * ```ts
 * const { shown, pending } = useProgressiveRows(() => props.items, { lot: 20, keyOf: (r) => r.id })
 * ```
 *
 * New rows cancel the lots left and start over from the first lot; rows that
 * keep the same ones on top (a refresh, a row changed) keep what is drawn.
 * A list of `above` rows or fewer (default 30) is drawn at once.
 */
import { computed, getCurrentScope, onScopeDispose, ref, shallowReactive, toValue, watch, type ComputedRef, type MaybeRefOrGetter } from 'vue'

export interface ProgressiveRowsOptions<T> {
  /** Rows per lot; `false` (or 0) draws every row at once */
  lot: MaybeRefOrGetter<number | false | null | undefined>
  /** Drawn at once up to this many rows (default 30) */
  above?: number
  /** A row's identity, to tell new rows from the same ones (default: the row itself) */
  keyOf?: (row: T) => unknown
}

export interface ProgressiveRowsReturn<T> {
  /** The rows to draw: the lots drawn so far, one array the lots are pushed onto */
  shown: ComputedRef<T[]>
  /** Lots are left to draw */
  pending: ComputedRef<boolean>
  /** Draws every row now, the lots left cancelled */
  drawAll: () => void
}

/** The default lot size */
export const PROGRESSIVE_ROWS_LOT = 20
/** Lists up to this many rows are drawn at once */
export const PROGRESSIVE_ROWS_ABOVE = 30

/** The lot size a list setting names: a number, else none (`false`, 0) */
export function progressiveLot(value: number | boolean | null | undefined): number {
  if (value === false || value === 0) return 0
  if (value === true || value === null || value === undefined) return PROGRESSIVE_ROWS_LOT
  const n = Math.floor(Number(value))
  return Number.isFinite(n) && n > 0 ? n : PROGRESSIVE_ROWS_LOT
}

export function useProgressiveRows<T>(
  rows: MaybeRefOrGetter<T[] | null | undefined>,
  options: ProgressiveRowsOptions<T>
): ProgressiveRowsReturn<T> {
  const above = options.above ?? PROGRESSIVE_ROWS_ABOVE
  const keyOf = options.keyOf ?? ((row: T) => row)
  const all = computed<T[]>(() => toValue(rows) ?? [])
  const lot = computed(() => {
    const v = toValue(options.lot)
    return v === null || v === undefined ? 0 : progressiveLot(v)
  })
  /**
   * The rows drawn so far, one array the lots are pushed onto: a component
   * that hands it to its rows as is keeps them from drawing again at each lot
   */
  const drawn = shallowReactive<T[]>([])
  const inLots = ref(false)

  let cancel: (() => void) | null = null
  function cancelLots(): void {
    cancel?.()
    cancel = null
  }
  /** The next lot after the next paint: a frame, then a task once it is painted */
  function nextLot(): void {
    let frame = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    const step = (): void => {
      timer = setTimeout(() => {
        cancel = null
        const from = drawn.length
        drawn.push(...all.value.slice(from, from + (lot.value || all.value.length)))
        if (drawn.length < all.value.length) nextLot()
      }, 0)
    }
    if (typeof requestAnimationFrame === 'function') frame = requestAnimationFrame(step)
    else step()
    cancel = () => {
      if (frame && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }
  /** The same rows on top as before */
  function sameHead(now: T[], old: T[] | undefined): boolean {
    if (!old?.length) return false
    const n = Math.min(lot.value, now.length, old.length)
    for (let i = 0; i < n; i++) if (keyOf(now[i]!) !== keyOf(old[i]!)) return false
    return true
  }

  let seen: T[] = []
  // Into the rows (the sources, then each one): a row put in place or pushed counts as new rows too
  watch([all, lot], () => {
    const now = all.value
    const old = seen
    seen = now.slice()
    cancelLots()
    if (!lot.value || now.length <= above) {
      inLots.value = false
      drawn.length = 0
      return
    }
    // The same rows on top keep what is drawn (all of them when they were drawn at once)
    const keep = sameHead(now, old) ? (inLots.value ? Math.max(drawn.length, lot.value) : now.length) : lot.value
    drawn.splice(0, drawn.length, ...now.slice(0, keep))
    inLots.value = true
    if (drawn.length < now.length) nextLot()
  }, { immediate: true, deep: 2 })
  if (getCurrentScope()) onScopeDispose(cancelLots)

  function drawAll(): void {
    cancelLots()
    if (inLots.value) drawn.splice(drawn.length, 0, ...all.value.slice(drawn.length))
  }

  return {
    shown: computed(() => (inLots.value ? (drawn as T[]) : all.value)),
    pending: computed(() => inLots.value && drawn.length < all.value.length),
    drawAll,
  }
}
