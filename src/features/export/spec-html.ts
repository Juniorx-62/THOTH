/**
 * fromSpec → CSS (decisão 0027, etapa 3): the Motion values of one element (entrance keyframes, hover,
 * press) written as plain CSS, so the HTML export of these animations comes from the same values as the
 * React one ("gerado", equal by construction). A spring becomes a `linear()` curve computed here by Motion
 * itself; the exported file carries no library.
 *
 * Pure functions, tested in spec-html.test.ts.
 */
import { calcGeneratorDuration, generateLinearEasing, spring } from 'motion'
import type { ElementSpecData } from '~/catalog/types'

type Value = number | string
type Values = Record<string, Value | Value[]>

const NAMED_EASE: Record<string, string> = { linear: 'linear', easeIn: 'ease-in', easeOut: 'ease-out', easeInOut: 'ease-in-out', ease: 'ease' }

export interface CssTiming {
  /** Milliseconds. */
  duration: number
  /** Milliseconds. */
  delay: number
  /** A CSS easing: cubic-bezier(), linear() or a keyword. */
  easing: string
}

/** The Motion transition as CSS timing. Springs are sampled every 10 ms into `linear()`. */
export function cssTiming(transition: Record<string, unknown>): CssTiming {
  const delay = Math.round(Number(transition.delay ?? 0) * 1000)
  if (transition.type === 'spring') {
    const opts: Record<string, unknown> = { keyframes: [0, 1] }
    for (const k of ['stiffness', 'damping', 'mass', 'bounce', 'visualDuration', 'restDelta', 'restSpeed']) if (transition[k] !== undefined) opts[k] = transition[k]
    // Motion's transition takes seconds; its generator, milliseconds.
    if (transition.duration !== undefined) opts.duration = Number(transition.duration) * 1000
    const gen = spring(opts as unknown as Parameters<typeof spring>[0])
    const duration = calcGeneratorDuration(gen)
    return { duration, delay, easing: generateLinearEasing((t) => gen.next(t * duration).value as number, duration, 10) }
  }
  const duration = Math.round(Number(transition.duration ?? 0.3) * 1000)
  const ease = transition.ease
  const easing = Array.isArray(ease) && ease.length === 4 ? `cubic-bezier(${ease.join(', ')})` : typeof ease === 'string' ? (NAMED_EASE[ease] ?? 'ease') : 'ease'
  return { duration, delay, easing }
}

const px = (v: Value) => (typeof v === 'number' ? `${v}px` : v)
const deg = (v: Value) => (typeof v === 'number' ? `${v}deg` : v)
const TRANSFORM: Record<string, (v: Value) => string> = {
  x: (v) => `translateX(${px(v)})`,
  y: (v) => `translateY(${px(v)})`,
  scale: (v) => `scale(${v})`,
  scaleX: (v) => `scaleX(${v})`,
  scaleY: (v) => `scaleY(${v})`,
  rotate: (v) => `rotate(${deg(v)})`,
}
const kebab = (k: string) => k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)

/** One frame of Motion values as CSS declarations (transforms joined in Motion's order: translate, scale, rotate). */
export function frameCss(values: Record<string, Value>): string[] {
  const transforms = Object.keys(TRANSFORM)
    .filter((k) => values[k] !== undefined)
    .map((k) => TRANSFORM[k](values[k]))
  const rest = Object.entries(values)
    .filter(([k]) => !(k in TRANSFORM))
    .map(([k, v]) => `${kebab(k)}: ${k === 'opacity' ? v : px(v)};`)
  return [...(transforms.length ? [`transform: ${transforms.join(' ')};`] : []), ...rest]
}

const fmt = (n: number) => String(Math.round(n * 100) / 100)

/** Keyframes "from → to" (or more stops, evenly spaced or at `times`) as an @keyframes block. */
export function keyframesCss(name: string, keyframes: Values, times?: number[]): string {
  const stops = Math.max(...Object.values(keyframes).map((v) => (Array.isArray(v) ? v.length : 1)), 2)
  const at = (i: number) => (times?.[i] ?? i / (stops - 1)) * 100
  const frames = Array.from({ length: stops }, (_, i) => {
    const values = Object.fromEntries(Object.entries(keyframes).map(([k, v]) => [k, Array.isArray(v) ? (v[Math.min(i, v.length - 1)] as Value) : v]))
    return `  ${fmt(at(i))}% { ${frameCss(values).join(' ')} }`
  })
  return `@keyframes ${name} {\n${frames.join('\n')}\n}`
}

/** Properties a hover or press changes, for the `transition` list. */
const transitioned = (values: Values) => [...new Set(Object.keys(values).map((k) => (k in TRANSFORM ? 'transform' : kebab(k))))]

/**
 * The CSS of one spec on the class `cls`: entrance as an animation that fills both ways (the element's own
 * style is the end state), hover and keyboard focus with :hover / :focus-visible, press with :active, and a
 * prefers-reduced-motion block that removes the movement (the content stays in its final state).
 */
export function specToCss(spec: ElementSpecData, cls: string, extra: { hoverShadow?: boolean } = {}): string {
  const t = cssTiming(spec.transition as Record<string, unknown>)
  const times = (spec.transition as { times?: number[] }).times
  const out: string[] = []
  const base: string[] = []
  if (spec.keyframes) {
    out.push(keyframesCss(`${cls}-entrada`, spec.keyframes, times))
    base.push(`animation: ${cls}-entrada ${t.duration}ms ${t.easing} ${t.delay}ms both;`)
  }
  const interactive = { ...(spec.whileHover ?? {}), ...(spec.whileTap ?? {}) }
  const props = [...transitioned(interactive), ...(extra.hoverShadow ? ['box-shadow'] : [])]
  if (props.length) base.push(`transition: ${props.map((p) => `${p} ${t.duration}ms ${t.easing}`).join(', ')};`)
  if (base.length) out.push(`.${cls} {\n  ${base.join('\n  ')}\n}`)
  if (spec.whileHover) {
    const decl = [...frameCss(flat(spec.whileHover)), ...(extra.hoverShadow ? ['box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.25), 0 8px 10px -6px rgb(0 0 0 / 0.2);'] : [])]
    out.push(`.${cls}:hover,\n.${cls}:focus-visible {\n  ${decl.join('\n  ')}\n}`)
  }
  if (spec.whileTap) out.push(`.${cls}:active {\n  ${frameCss(flat(spec.whileTap)).join('\n  ')}\n}`)
  out.push(`@media (prefers-reduced-motion: reduce) {\n  .${cls} {\n    animation: none;\n    transition: none;\n  }\n}`)
  return out.join('\n\n')
}

/** Hover and press values are single targets; an array keeps its last value. */
const flat = (values: Values): Record<string, Value> => Object.fromEntries(Object.entries(values).map(([k, v]) => [k, Array.isArray(v) ? (v[v.length - 1] as Value) : v]))
