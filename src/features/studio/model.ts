/**
 * The studio's model: what a background is made of, the CSS it becomes, its
 * contrast against text and the presets. Pure functions, no React: the page
 * only draws what this returns, and the code panel shows the same strings the
 * preview runs.
 */
import { GLSL_EXAMPLES } from './glsl'

export type BgKind = 'linear' | 'radial' | 'conic' | 'mesh' | 'shader' | 'glsl'
export type Motion = 'none' | 'rotate' | 'flow' | 'hue'
export type TextTone = 'auto' | 'light' | 'dark'
export type TestSiteId = 'saas' | 'loja' | 'portfolio' | 'vazio'

export interface Stop {
  color: string
  /** 0 to 100, for the linear, radial and conic kinds. */
  at: number
  /** Where the colour sits, in %, for the mesh kind (dragged on the stage). Absent: the default spot. */
  x?: number
  y?: number
}

export interface StudioState {
  kind: BgKind
  stops: Stop[]
  angle: number
  /** Centre of the radial and conic kinds, in %. */
  x: number
  y: number
  motion: Motion
  /** Seconds of one turn / one loop. */
  duration: number
  grain: number
  /** Shader only. */
  speed: number
  scale: number
  warp: number
  /** Fragment shader source, for the glsl kind. */
  glsl: string
  site: TestSiteId
  text: TextTone
}

export const KINDS: Array<{ id: BgKind; label: string }> = [
  { id: 'linear', label: 'Linear' },
  { id: 'radial', label: 'Radial' },
  { id: 'conic', label: 'Cônico' },
  { id: 'mesh', label: 'Malha' },
  { id: 'shader', label: 'Shader fluido' },
  { id: 'glsl', label: 'Shader em código' },
]

export const MAX_STOPS = 6

/** The shader the "Shader em código" kind starts with: it uses the four colours of the studio and the time. */
export const DEFAULT_GLSL = GLSL_EXAMPLES[0]!.source

export const DEFAULT_STATE: StudioState = {
  kind: 'mesh',
  stops: [
    { color: '#121120', at: 0 },
    { color: '#2e2a6b', at: 35 },
    { color: '#6b3a5c', at: 70 },
    { color: '#8a4a32', at: 100 },
  ],
  angle: 135,
  x: 50,
  y: 40,
  motion: 'flow',
  duration: 18,
  grain: 0.08,
  speed: 0.35,
  scale: 1.4,
  warp: 0.8,
  glsl: DEFAULT_GLSL,
  site: 'vazio',
  text: 'auto',
}

const st = (...c: string[]): Stop[] => c.map((color, i) => ({ color, at: Math.round((i / Math.max(1, c.length - 1)) * 100) }))
const gl = (i: number) => GLSL_EXAMPLES[i]!.source

export const PRESETS: Array<{ name: string; group: 'Degradês' | 'Malhas' | 'Shaders' | 'Código'; state: Partial<StudioState> }> = [
  { name: 'Pôr do sol', group: 'Degradês', state: { kind: 'linear', angle: 160, stops: st('#1e1b4b', '#be185d', '#fb923c'), motion: 'hue' } },
  { name: 'Oceano', group: 'Degradês', state: { kind: 'linear', angle: 200, stops: st('#020617', '#0e7490', '#67e8f9'), motion: 'flow' } },
  { name: 'Lavanda', group: 'Degradês', state: { kind: 'linear', angle: 120, stops: st('#ede9fe', '#c4b5fd', '#f9a8d4'), motion: 'none', text: 'dark' } },
  { name: 'Grafite', group: 'Degradês', state: { kind: 'linear', angle: 180, stops: st('#09090b', '#27272a', '#52525b'), motion: 'none', grain: 0.12 } },
  { name: 'Papel', group: 'Degradês', state: { kind: 'radial', x: 30, y: 20, stops: st('#fff7ed', '#fde68a', '#fecdd3'), motion: 'none', text: 'dark' } },
  { name: 'Eclipse', group: 'Degradês', state: { kind: 'radial', x: 50, y: 110, stops: st('#fb923c', '#7c2d12', '#0c0a09'), motion: 'none' } },
  { name: 'Duna', group: 'Degradês', state: { kind: 'conic', angle: 0, stops: st('#f3ebdd', '#e6cfae', '#d9b48f', '#f3ebdd'), motion: 'rotate', text: 'dark', grain: 0.1 } },
  { name: 'Opala', group: 'Degradês', state: { kind: 'conic', angle: 30, x: 50, y: 50, stops: st('#ece6f6', '#d8ecef', '#f5e4da', '#ece6f6'), motion: 'rotate', duration: 24, text: 'dark', grain: 0.05 } },
  { name: 'Aurora', group: 'Malhas', state: { kind: 'mesh', stops: st('#06141f', '#0ea5a4', '#22c55e', '#7c3aed'), motion: 'flow' } },
  { name: 'Floresta', group: 'Malhas', state: { kind: 'mesh', stops: st('#0f1a12', '#2c4a32', '#56724a', '#355449'), motion: 'flow', duration: 26, grain: 0.1 } },
  { name: 'Algodão-doce', group: 'Malhas', state: { kind: 'mesh', stops: st('#fdf2f8', '#f9a8d4', '#a5b4fc', '#99f6e4'), motion: 'flow', text: 'dark', grain: 0.05 } },
  { name: 'Vinho', group: 'Malhas', state: { kind: 'mesh', stops: st('#1c0a14', '#9f1239', '#f97316', '#6d28d9'), motion: 'none', grain: 0.1 } },
  { name: 'Fluxo azul', group: 'Shaders', state: { kind: 'shader', stops: st('#0b1020', '#1d4ed8', '#38bdf8', '#e0f2fe') } },
  { name: 'Brasa', group: 'Shaders', state: { kind: 'shader', warp: 1.2, scale: 1.8, stops: st('#0c0a09', '#7f1d1d', '#ea580c', '#fde047') } },
  { name: 'Neblina', group: 'Shaders', state: { kind: 'shader', warp: 0.5, scale: 0.9, speed: 0.15, stops: st('#f8fafc', '#cbd5e1', '#94a3b8', '#e2e8f0'), text: 'dark', grain: 0.04 } },
  { name: 'Plasma', group: 'Shaders', state: { kind: 'shader', warp: 2, scale: 2.4, speed: 0.6, stops: st('#0f0d14', '#3d2470', '#86385c', '#94542a') } },
  { name: 'Ondas (código)', group: 'Código', state: { kind: 'glsl', glsl: gl(0), stops: st('#0a0f24', '#2563eb', '#22d3ee', '#f0f9ff') } },
  { name: 'Lanterna (código)', group: 'Código', state: { kind: 'glsl', glsl: gl(1), stops: st('#050816', '#312e81', '#6366f1', '#e0e7ff') } },
  { name: 'Anéis (código)', group: 'Código', state: { kind: 'glsl', glsl: gl(2), stops: st('#04100c', '#065f46', '#34d399', '#ecfdf5') } },
  { name: 'Pontos (código)', group: 'Código', state: { kind: 'glsl', glsl: gl(3), stops: st('#0c0a09', '#9a3412', '#fb923c', '#ffedd5') } },
]

/* ------------------------------------------------------------------ colour */

const hex = (c: string) => {
  const h = c.replace('#', '')
  const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h.padEnd(6, '0').slice(0, 6), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const
}

/** WCAG relative luminance. */
export function luminance(color: string) {
  const [r, g, b] = hex(color).map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/** The text colour the studio uses over the background. */
export function textColor(s: StudioState) {
  if (s.text === 'light') return '#ffffff'
  if (s.text === 'dark') return '#0b0b12'
  const avg = s.stops.reduce((a, st) => a + luminance(st.color), 0) / Math.max(1, s.stops.length)
  return avg > 0.35 ? '#0b0b12' : '#ffffff'
}

/** The worst contrast between the text and any of the colours: what the studio shows as a verdict. */
export function worstContrast(s: StudioState) {
  const t = textColor(s)
  return Math.min(...s.stops.map((st) => contrast(t, st.color)))
}

export const verdict = (ratio: number) => (ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA só para texto grande' : 'Reprovado')

/* --------------------------------------------------------------------- CSS */

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

const sorted = (s: StudioState) => [...s.stops].sort((a, b) => a.at - b.at)
const list = (s: StudioState) => sorted(s).map((st) => `${st.color} ${Math.round(st.at)}%`).join(', ')

const SPOTS: Array<[number, number]> = [[18, 22], [82, 18], [78, 82], [20, 80], [50, 50], [50, 10]]
/** Where the i-th blob of a mesh sits until it is dragged. */
export const defaultSpot = (i: number): [number, number] => SPOTS[i % SPOTS.length]!

/** The value of `background` for the CSS kinds (not for the shader). */
export function gradientValue(s: StudioState, angleVar = false): string {
  const angle = angleVar ? 'var(--ang)' : `${Math.round(s.angle)}deg`
  switch (s.kind) {
    case 'linear':
      return `linear-gradient(${angle}, ${list(s)})`
    case 'radial':
      return `radial-gradient(circle at ${Math.round(s.x)}% ${Math.round(s.y)}%, ${list(s)})`
    case 'conic':
      return `conic-gradient(from ${angle} at ${Math.round(s.x)}% ${Math.round(s.y)}%, ${list(s)}, ${sorted(s)[0]!.color} 100%)`
    case 'mesh': {
      // Blobs of colour over the first colour, each at its own spot (dragged on the stage, or the default one).
      const [base, ...blobs] = s.stops
      const layers = blobs.map((st, i) => {
        const [dx, dy] = defaultSpot(i)
        return `radial-gradient(at ${Math.round(st.x ?? dx)}% ${Math.round(st.y ?? dy)}%, ${st.color} 0, transparent 58%)`
      })
      return [...layers, base!.color].join(',\n    ')
    }
    default:
      return ''
  }
}

const rotates = (s: StudioState) => s.motion === 'rotate' && (s.kind === 'linear' || s.kind === 'conic')

/** The `animation` value of the background (and its size), or empty for a still one. */
export function animationOf(s: StudioState): { animation: string; size: string } {
  if (s.motion === 'flow') return { animation: `fundo-fluxo ${s.duration}s ease-in-out infinite`, size: '200% 200%' }
  if (rotates(s)) return { animation: `fundo-giro ${s.duration}s linear infinite`, size: '' }
  if (s.motion === 'hue') return { animation: `fundo-matiz ${s.duration}s linear infinite`, size: '' }
  return { animation: '', size: '' }
}

/** The @property and @keyframes the motion needs (empty for a still background). */
export function keyframesCss(s: StudioState): string[] {
  const out: string[] = []
  if (rotates(s)) out.push(`@property --ang {\n  syntax: '<angle>';\n  inherits: false;\n  initial-value: ${Math.round(s.angle)}deg;\n}`)
  if (s.motion === 'flow') out.push(`@keyframes fundo-fluxo {\n  0%, 100% { background-position: 0% 50%; }\n  50% { background-position: 100% 50%; }\n}`)
  if (rotates(s)) out.push(`@keyframes fundo-giro {\n  to { --ang: ${Math.round(s.angle) + 360}deg; }\n}`)
  if (s.motion === 'hue') out.push(`@keyframes fundo-matiz {\n  to { filter: hue-rotate(360deg); }\n}`)
  return out
}

/** The grain, as a layer over the background (`selector::after`). */
export const grainRule = (s: StudioState, selector: string) =>
  `${selector}::after {\n  content: '';\n  position: absolute;\n  inset: 0;\n  z-index: -1;\n  background-image: ${GRAIN};\n  opacity: ${s.grain.toFixed(2)};\n  mix-blend-mode: overlay;\n  pointer-events: none;\n}`

/** The CSS the studio runs and shows: a class with the background, its motion and the grain. */
export function buildCss(s: StudioState, selector = '.fundo'): string {
  const body = gradientValue(s, rotates(s))
  const { animation, size } = animationOf(s)
  const frames = keyframesCss(s)
  const out: string[] = []
  if (rotates(s)) out.push(frames.shift()! + '\n')
  const decl = [`position: relative;`, `isolation: isolate;`, `overflow: hidden;`, `background: ${body};`]
  if (size) decl.push(`background-size: ${size};`)
  if (animation) decl.push(`animation: ${animation};`)
  out.push(`${selector} {\n  ${decl.join('\n  ')}\n}`)
  if (s.grain > 0) out.push(grainRule(s, selector))
  out.push(...frames)
  out.push(`@media (prefers-reduced-motion: reduce) {\n  ${selector} { animation: none; }\n}`)
  return out.join('\n\n')
}

/* ----------------------------------------------------------- sanitising */

const HEX = /^#[0-9a-fA-F]{6}$/
const num = (v: unknown, min: number, max: number, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback)
const oneOf = <T extends string>(v: unknown, list: readonly T[], fallback: T): T => (typeof v === 'string' && (list as readonly string[]).includes(v) ? (v as T) : fallback)

/** Any parsed JSON into a valid state: unknown fields are dropped, bad values fall back to the default. Used for URLs, files and storage. */
export function sanitizeState(input: unknown): StudioState {
  const d = DEFAULT_STATE
  const o = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const kind = oneOf(o.kind, KINDS.map((k) => k.id), d.kind)
  const raw = Array.isArray(o.stops) ? o.stops : []
  const stops: Stop[] = raw
    .filter((x): x is Record<string, unknown> => !!x && typeof x === 'object' && HEX.test(String((x as Record<string, unknown>).color)))
    .slice(0, MAX_STOPS)
    .map((x) => {
      const stop: Stop = { color: String(x.color).toLowerCase(), at: num(x.at, 0, 100, 0) }
      if (typeof x.x === 'number' && typeof x.y === 'number') {
        stop.x = num(x.x, 0, 100, 50)
        stop.y = num(x.y, 0, 100, 50)
      }
      return stop
    })
  const final = stops.length >= 2 ? stops : d.stops
  return {
    kind,
    stops: kind === 'shader' || kind === 'glsl' ? final.slice(0, 4) : final,
    angle: num(o.angle, 0, 360, d.angle),
    x: num(o.x, 0, 100, d.x),
    y: num(o.y, 0, 100, d.y),
    motion: oneOf(o.motion, ['none', 'rotate', 'flow', 'hue'] as const, d.motion),
    duration: num(o.duration, 2, 60, d.duration),
    grain: num(o.grain, 0, 0.3, d.grain),
    speed: num(o.speed, 0, 2, d.speed),
    scale: num(o.scale, 0.5, 4, d.scale),
    warp: num(o.warp, 0, 2.5, d.warp),
    glsl: typeof o.glsl === 'string' && o.glsl.length <= 20000 ? o.glsl : d.glsl,
    site: oneOf(o.site, ['saas', 'loja', 'portfolio', 'vazio'] as const, d.site),
    text: oneOf(o.text, ['auto', 'light', 'dark'] as const, d.text),
  }
}

/* ------------------------------------------------------------- JSON file */

export const CONFIG_FORMAT = 'thoth-studio'

/** The configuration as a JSON file: easy to keep, version and send. */
export const exportConfig = (s: StudioState) => JSON.stringify({ formato: CONFIG_FORMAT, versao: 1, estado: s }, null, 2)

/** Reads a configuration file. Accepts the exported shape or a bare state. */
export function parseConfig(text: string): { ok: true; state: StudioState } | { ok: false; error: string } {
  if (text.length > 200_000) return { ok: false, error: 'O arquivo é grande demais para ser uma configuração do estúdio.' }
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return { ok: false, error: 'O arquivo não é um JSON válido.' }
  }
  const body = json && typeof json === 'object' && 'estado' in json ? (json as { estado: unknown }).estado : json
  if (!body || typeof body !== 'object' || !('kind' in body) || !('stops' in body)) return { ok: false, error: 'Não parece uma configuração do estúdio (faltam o tipo e as cores).' }
  return { ok: true, state: sanitizeState(body) }
}

/* -------------------------------------------------------------- sharing */

/** The state in a URL-safe string, to open the test site in a new tab. */
export const encodeState = (s: StudioState) => {
  // The shader source is long: only a state that uses it carries it.
  const { glsl, ...rest } = s
  return btoa(unescape(encodeURIComponent(JSON.stringify(s.kind === 'glsl' ? { ...rest, glsl } : rest)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeState(raw: string | undefined): StudioState {
  if (!raw) return DEFAULT_STATE
  try {
    const json = decodeURIComponent(escape(atob(raw.replace(/-/g, '+').replace(/_/g, '/'))))
    return sanitizeState(JSON.parse(json))
  } catch {
    return DEFAULT_STATE
  }
}

/* --------------------------------------------------------------- random */

const toHex = (h: number, s: number, l: number) => {
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0')
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

/** A harmonious palette from a hue: dark base first, then lighter colours that drift around the hue. `rand` returns 0..1. */
export function randomStops(count: number, rand: () => number = Math.random): Stop[] {
  const hue = rand() * 360
  const spread = 30 + rand() * 90
  const light = rand() > 0.25
  return Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0 : i / (count - 1)
    const l = light ? 0.1 + t * 0.55 : 0.95 - t * 0.5
    return { color: toHex((hue + t * spread + 360) % 360, 0.55 + rand() * 0.35, l), at: Math.round(t * 100) }
  })
}
