/**
 * Secrets revealed on the app's terms (#5645, #5649): the values the app
 * served, by path text, each hidden again after a while. Shared by
 * QdSchemaForm and the schema builder; a revealed value lives here only,
 * never in the value or the text being edited.
 */
import { onBeforeUnmount, reactive, ref } from 'vue'
import { pathKey, type ValuePath } from './schemaForm'

export interface SecretRevealOptions {
  /** May the user see a secret (the app checks the right) */
  canReveal: () => boolean
  revealSecret: () => ((path: ValuePath) => Promise<string>) | null | undefined
  /** Several in one call, by path text */
  revealSecrets?: () => ((paths: ValuePath[]) => Promise<Record<string, string>>) | null | undefined
  /** In ms; 0: until hidden */
  timeout: () => number
  /** Secrets shown: their paths as text, never their values */
  onReveal: (paths: string[], list: ValuePath[]) => void
}

export function useSecretReveal(options: SecretRevealOptions) {
  const revealed = reactive<Record<string, string>>({})
  const pending = ref(new Set<string>())
  const timers = new Map<string, ReturnType<typeof setTimeout>>()

  function hideKey(key: string): void {
    delete revealed[key]
    const timer = timers.get(key)
    if (timer) clearTimeout(timer)
    timers.delete(key)
  }
  const hide = (path: ValuePath): void => hideKey(pathKey(path))
  const hideAll = (): void => Object.keys(revealed).forEach(hideKey)

  const enabled = (): boolean => options.canReveal() && !!(options.revealSecret() || options.revealSecrets?.())

  async function fetchSecrets(paths: ValuePath[]): Promise<Record<string, string>> {
    const many = options.revealSecrets?.()
    if (many) return (await many(paths)) ?? {}
    const one = options.revealSecret()
    if (!one) return {}
    const out: Record<string, string> = {}
    await Promise.all(
      paths.map(async (path) => {
        out[pathKey(path)] = await one(path)
      })
    )
    return out
  }

  async function reveal(paths: ValuePath[]): Promise<void> {
    if (!enabled() || !paths.length) return
    const keys = paths.map(pathKey)
    pending.value = new Set([...pending.value, ...keys])
    try {
      const values = await fetchSecrets(paths)
      const shown: string[] = []
      const shownPaths: ValuePath[] = []
      for (const path of paths) {
        const key = pathKey(path)
        if (!(key in values)) continue
        revealed[key] = String(values[key])
        shown.push(key)
        shownPaths.push(path)
        const old = timers.get(key)
        if (old) clearTimeout(old)
        const ms = options.timeout()
        if (ms > 0) timers.set(key, setTimeout(() => hideKey(key), ms))
      }
      if (shown.length) options.onReveal(shown, shownPaths)
    } catch (err) {
      console.warn('[qdadm] revealing a secret failed', err)
    } finally {
      const next = new Set(pending.value)
      keys.forEach((k) => next.delete(k))
      pending.value = next
    }
  }

  onBeforeUnmount(() => timers.forEach((timer) => clearTimeout(timer)))

  return { revealed, pending, reveal, hide, hideKey, hideAll, enabled }
}
