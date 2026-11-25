/**
 * The studio's model: what a background is made of, the CSS it becomes, its
 * contrast against text and the presets. Pure functions, no React: the page
 * only draws what this returns, and the code panel shows the same strings the
 * preview runs.
 */
export type BgKind = 'linear' | 'radial' | 'conic' | 'mesh' | 'shader'
export type Motion = 'none' | 'rotate' | 'flow' | 'hue'
export type TextTone = 'auto' | 'light' | 'dark'
export type TestSiteId = 'saas' | 'loja' | 'portfolio' | 'vazio'

export interface Stop {
  color: string
  /** 0 to 100, for the linear, radial and conic kinds. */
  at: number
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
  site: TestSiteId
  text: TextTone
}

export const KINDS: Array<{ id: BgKind; label: string }> = [
  { id: 'linear', label: 'Linear' },
  { id: 'radial', label: 'Radial' },
  { id: 'conic', label: 'Cônico' },
  { id: 'mesh', label: 'Malha' },
  { id: 'shader', label: 'Shader fluido' },
]

export const MAX_STOPS = 6

export const DEFAULT_STATE: StudioState = {
  kind: 'mesh',
  stops: [
    { color: '#0b1020', at: 0 },
    { color: '#1d4ed8', at: 35 },
    { color: '#7c3aed', at: 70 },
    { color: '#ec4899', at: 100 },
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
  site: 'saas',
  text: 'auto',
}

export const PRESETS: Array<{ name: string; state: Partial<StudioState> }> = [
  { name: 'Aurora', state: { kind: 'mesh', stops: [{ color: '#06141f', at: 0 }, { color: '#0ea5a4', at: 35 }, { color: '#22c55e', at: 70 }, { color: '#7c3aed', at: 100 }], motion: 'flow' } },
  { name: 'Pôr do sol', state: { kind: 'linear', angle: 160, stops: [{ color: '#1e1b4b', at: 0 }, { color: '#be185d', at: 50 }, { color: '#fb923c', at: 100 }], motion: 'hue' } },
  { name: 'Papel', state: { kind: 'radial', x: 30, y: 20, stops: [{ color: '#fff7ed', at: 0 }, { color: '#fde68a', at: 55 }, { color: '#fecdd3', at: 100 }], motion: 'none', text: 'dark' } },
  { name: 'Neon', state: { kind: 'conic', angle: 0, stops: [{ color: '#0b0b12', at: 0 }, { color: '#22d3ee', at: 30 }, { color: '#a855f7', at: 60 }, { color: '#0b0b12', at: 100 }], motion: 'rotate' } },
  { name: 'Fluxo azul', state: { kind: 'shader', stops: [{ color: '#0b1020', at: 0 }, { color: '#1d4ed8', at: 33 }, { color: '#38bdf8', at: 66 }, { color: '#e0f2fe', at: 100 }] } },
  { name: 'Brasa', state: { kind: 'shader', warp: 1.2, scale: 1.8, stops: [{ color: '#0c0a09', at: 0 }, { color: '#7f1d1d', at: 33 }, { color: '#ea580c', at: 66 }, { color: '#fde047', at: 100 }] } },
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
      const cs = sorted(s)
      // Blobs of colour spread around the box over the first colour.
      const spots = [[18, 22], [82, 18], [78, 82], [20, 80], [50, 50], [50, 10]]
      const blobs = cs.slice(1).map((st, i) => `radial-gradient(at ${spots[i % spots.length]![0]}% ${spots[i % spots.length]![1]}%, ${st.color} 0, transparent 58%)`)
      return `${blobs.join(',\n    ')},\n    ${cs[0]!.color}`
    }
    default:
      return ''
  }
}

/** The CSS the studio runs and shows: a class with the background, its motion and the grain. */
export function buildCss(s: StudioState, selector = '.fundo'): string {
  const body = gradientValue(s, s.motion === 'rotate' && (s.kind === 'linear' || s.kind === 'conic'))
  const out: string[] = []
  const rotate = s.motion === 'rotate' && (s.kind === 'linear' || s.kind === 'conic')
  if (rotate) out.push(`@property --ang {\n  syntax: '<angle>';\n  inherits: false;\n  initial-value: ${Math.round(s.angle)}deg;\n}\n`)
  const decl = [`position: relative;`, `isolation: isolate;`, `overflow: hidden;`, `background: ${body};`]
  if (s.motion === 'flow') decl.push(`background-size: 200% 200%;`, `animation: fundo-fluxo ${s.duration}s ease-in-out infinite;`)
  if (rotate) decl.push(`animation: fundo-giro ${s.duration}s linear infinite;`)
  if (s.motion === 'hue') decl.push(`animation: fundo-matiz ${s.duration}s linear infinite;`)
  out.push(`${selector} {\n  ${decl.join('\n  ')}\n}`)
  if (s.grain > 0) {
    out.push(`${selector}::after {\n  content: '';\n  position: absolute;\n  inset: 0;\n  z-index: -1;\n  background-image: ${GRAIN};\n  opacity: ${s.grain.toFixed(2)};\n  mix-blend-mode: overlay;\n  pointer-events: none;\n}`)
  }
  if (s.motion === 'flow') out.push(`@keyframes fundo-fluxo {\n  0%, 100% { background-position: 0% 50%; }\n  50% { background-position: 100% 50%; }\n}`)
  if (rotate) out.push(`@keyframes fundo-giro {\n  to { --ang: ${Math.round(s.angle) + 360}deg; }\n}`)
  if (s.motion === 'hue') out.push(`@keyframes fundo-matiz {\n  to { filter: hue-rotate(360deg); }\n}`)
  out.push(`@media (prefers-reduced-motion: reduce) {\n  ${selector} { animation: none; }\n}`)
  return out.join('\n\n')
}

/* -------------------------------------------------------------- sharing */

/** The state in a URL-safe string, to open the test site in a new tab. */
export const encodeState = (s: StudioState) => btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

export function decodeState(raw: string | undefined): StudioState {
  if (!raw) return DEFAULT_STATE
  try {
    const json = decodeURIComponent(escape(atob(raw.replace(/-/g, '+').replace(/_/g, '/'))))
    return { ...DEFAULT_STATE, ...(JSON.parse(json) as Partial<StudioState>) }
  } catch {
    return DEFAULT_STATE
  }
}
