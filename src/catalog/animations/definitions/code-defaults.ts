import { printValue, raw } from '../print'

export { raw }

/**
 * Props the code could not write in: no `  name = value,` line in the file.
 * The demo passes them and the copied code would not, so check:catalog fails
 * on any (it reads this after generating every animation's code).
 */
const missing = new Set<string>()
export const missingDefaults = () => [...missing]

/**
 * The real source of an interactive effect, with the lab's current settings as
 * the component's default props. Each default sits on its own line in the
 * source (`  name = value,`), so the first such line is rewritten. Values are
 * printed as code (`printValue`): numbers, strings, arrays, objects or raw().
 */
export function withDefaults(source: LazySource | string, values: Record<string, unknown>) {
  const text = typeof source === 'string' ? source : source.get()
  if (text === undefined) return LOADING_CODE
  let out = text.replace(/\r\n/g, '\n')
  const component = /export\s+(?:default\s+)?function\s+(\w+)/.exec(out)?.[1] ?? '?'
  for (const [name, value] of Object.entries(values)) {
    const line = new RegExp(`^(\\s+${name} = ).*?(,?)$`, 'm')
    if (!line.test(out)) {
      missing.add(`${component}: ${name}`)
      continue
    }
    out = out.replace(line, (_, head: string, comma: string) => `${head}${printValue(value)}${comma}`)
  }
  return out
}

/* ------------------------------------------------------------------ lazy */

/** Shown for the instant between opening an effect and its source arriving. */
export const LOADING_CODE = '// Carregando o código…'

const listeners = new Set<() => void>()
const starters = new Set<() => Promise<void>>()
let version = 0

export interface LazySource {
  /** The source text once loaded, else undefined. Never starts a download by itself. */
  get(): string | undefined
}

/**
 * Source text of an effect, kept out of the main bundle (`import('….tsx?raw')`
 * becomes its own small chunk).
 *
 * Downloads start only from `lazySources.loadAll()`, called in an effect on the
 * effect's page: the server and the first client render (hydration) both show
 * LOADING_CODE, then the page re-renders through `lazySources` with the code.
 * Starting it during render would let the server (which keeps modules between
 * requests) send the full code while the browser still renders the placeholder.
 */
export function lazySource(load: () => Promise<{ default: string }>): LazySource {
  let text: string | undefined
  let pending: Promise<void> | undefined
  starters.add(() => {
    if (text !== undefined) return Promise.resolve()
    pending ??= load().then(
      (m) => {
        text = m.default
        version++
        listeners.forEach((l) => l())
      },
      () => {
        // A failed download can be tried again by the next loadAll().
        pending = undefined
      },
    )
    return pending
  })
  return { get: () => text }
}

/** Changes whenever a lazy source finishes loading (for useSyncExternalStore). */
export const lazySources = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  version: () => version,
  /**
   * Starts every pending download (they are small; the page shows the code as
   * each arrives). Resolves once all of them have settled, for scripts that need
   * every source at once; a download that failed stays missing.
   */
  loadAll: (): Promise<void> => Promise.all([...starters].map((start) => start())).then(() => undefined),
}
