/**
 * Values written as code. The animations print the same values their demos
 * run (transitions, keyframes, default props), so the copied code can never
 * say something the demo does not do.
 */

/** A value written into the code exactly as given (an expression, not a string). */
export interface RawCode {
  raw: string
}

export const raw = (code: string): RawCode => ({ raw: code })

const isRaw = (v: unknown): v is RawCode => !!v && typeof v === 'object' && typeof (v as RawCode).raw === 'string' && Object.keys(v).length === 1

const quote = (s: string) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`
const key = (k: string) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : quote(k))

/** A JavaScript literal for a plain value: `{ opacity: 0, y: 12 }`, `[0.16, 1, 0.3, 1]`, `'spring'`. */
export function printValue(v: unknown): string {
  if (isRaw(v)) return v.raw
  if (typeof v === 'string') return quote(v)
  if (typeof v === 'number') return Number.isFinite(v) ? String(Math.round(v * 1e6) / 1e6) : v > 0 ? 'Infinity' : v < 0 ? '-Infinity' : 'NaN'
  if (typeof v === 'boolean' || v === null) return String(v)
  if (v === undefined) return 'undefined'
  if (Array.isArray(v)) return `[${v.map(printValue).join(', ')}]`
  if (typeof v === 'object') {
    const entries = Object.entries(v as Record<string, unknown>).filter(([, x]) => x !== undefined)
    return entries.length ? `{ ${entries.map(([k, x]) => `${key(k)}: ${printValue(x)}`).join(', ')} }` : '{}'
  }
  throw new Error(`Valor que não vira código: ${String(v)}`)
}

/** A Motion transition as code, without a zero delay: `{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }`. */
export function printTransition(t: Record<string, unknown>, extra = '') {
  const { delay, ...rest } = t
  const body = printValue(delay ? { ...rest, delay } : rest).replace(/^\{ ?|\s?\}$/g, '')
  return `{ ${[body, extra].filter(Boolean).join(', ')} }`
}
