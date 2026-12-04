/**
 * useProgressiveRows (#5757): rows drawn in lots, a paint between each.
 *
 * Run: npm test
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { ref, nextTick, effectScope } from 'vue'
import { useProgressiveRows, progressiveLot } from '../../src/composables/useProgressiveRows'

const rows = (n, from = 0) => Array.from({ length: n }, (_, i) => ({ id: from + i }))
const inScope = (fn) => {
  const scope = effectScope()
  return { r: scope.run(fn), stop: () => scope.stop() }
}
afterEach(() => vi.useRealTimers())

describe('useProgressiveRows (#5757)', () => {
  it('the first lot, then a lot per paint, then the rows themselves', async () => {
    vi.useFakeTimers()
    const list = ref(rows(50))
    const { r } = inScope(() => useProgressiveRows(list, { lot: 20, keyOf: (x) => x.id }))
    expect(r.shown.value.length).toBe(20)
    expect(r.pending.value).toBe(true)
    vi.advanceTimersByTime(20)
    expect(r.shown.value.length).toBe(40)
    vi.advanceTimersByTime(20)
    expect(r.shown.value.length).toBe(50)
    expect(r.pending.value).toBe(false)
  })

  it('one array through the lots: the rows drawn are not handed again', () => {
    vi.useFakeTimers()
    const { r } = inScope(() => useProgressiveRows(ref(rows(50)), { lot: 20 }))
    const first = r.shown.value
    vi.advanceTimersByTime(60)
    expect(r.shown.value).toBe(first)
    expect(first.length).toBe(50)
  })

  it('a row pushed in place counts', async () => {
    vi.useFakeTimers()
    const list = ref(rows(50))
    const { r } = inScope(() => useProgressiveRows(list, { lot: 20, keyOf: (x) => x.id }))
    vi.advanceTimersByTime(60)
    list.value.push({ id: 999 })
    await nextTick()
    vi.advanceTimersByTime(60)
    expect(r.shown.value.length).toBe(51)
  })

  it('a short list, or no lot, at once', () => {
    const { r: short } = inScope(() => useProgressiveRows(ref(rows(30)), { lot: 20 }))
    expect(short.shown.value.length).toBe(30)
    const { r: off } = inScope(() => useProgressiveRows(ref(rows(100)), { lot: false }))
    expect(off.shown.value.length).toBe(100)
  })

  it('a lot set later applies to the rows there', async () => {
    const lot = ref(false)
    const { r } = inScope(() => useProgressiveRows(ref(rows(100)), { lot }))
    expect(r.shown.value.length).toBe(100)
    // The same rows: what is drawn stays drawn
    lot.value = 10
    await nextTick()
    expect(r.shown.value.length).toBe(100)
  })

  it('stopping the scope cancels the lots left; drawAll draws them now', async () => {
    vi.useFakeTimers()
    const list = ref(rows(100))
    const a = inScope(() => useProgressiveRows(list, { lot: 20 }))
    a.stop()
    vi.advanceTimersByTime(200)
    expect(a.r.shown.value.length).toBe(20)
    const b = inScope(() => useProgressiveRows(list, { lot: 20 }))
    b.r.drawAll()
    expect(b.r.shown.value.length).toBe(100)
    vi.advanceTimersByTime(200)
    expect(b.r.shown.value.length).toBe(100)
  })

  it('progressiveLot reads a list setting', () => {
    expect(progressiveLot(false)).toBe(0)
    expect(progressiveLot(0)).toBe(0)
    expect(progressiveLot(true)).toBe(20)
    expect(progressiveLot(undefined)).toBe(20)
    expect(progressiveLot(7.6)).toBe(7)
    expect(progressiveLot(-3)).toBe(20)
  })
})
