/**
 * Colour helpers for the inspector: turn any computed CSS colour into sRGB,
 * find the colour actually painted behind an element and grade its contrast.
 */
import { contrastRatio } from '~/lib/color'

export interface Rgba {
  r: number
  g: number
  b: number
  /** 0–1 */
  a: number
}

let ctx: CanvasRenderingContext2D | null | undefined

const RGB = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i

/** Parses rgb()/rgba() quickly; anything else (oklab(), color(srgb …), names) goes through a 1 × 1 canvas. */
export function parseColor(css: string): Rgba | null {
  const s = css.trim()
  if (!s) return null
  if (s === 'transparent') return { r: 0, g: 0, b: 0, a: 0 }
  const m = RGB.exec(s)
  if (m) {
    const alpha = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4])
    return { r: Math.round(+m[1]), g: Math.round(+m[2]), b: Math.round(+m[3]), a: alpha }
  }
  if (typeof document === 'undefined') return null
  if (ctx === undefined) ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!ctx) return null
  // A sentinel tells an invalid colour (ignored by the canvas) from a real one.
  ctx.fillStyle = '#010203'
  ctx.fillStyle = s
  if (ctx.fillStyle === '#010203' && !/^#010203$/i.test(s)) return null
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
  return { r, g, b, a: a / 255 }
}

const hex2 = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0').toUpperCase()

export function toHex(c: Rgba): string {
  return `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}`
}

/** "#F6F6F0", or "#F6F6F0 · 60%" when translucent: short enough for a tooltip row. */
export function describeColor(c: Rgba): string {
  return c.a >= 0.995 ? toHex(c) : `${toHex(c)} · ${Math.round(c.a * 100)}%`
}

/** `top` painted over `bottom` (source-over). */
export function over(top: Rgba, bottom: Rgba): Rgba {
  const a = top.a + bottom.a * (1 - top.a)
  if (a === 0) return { r: 0, g: 0, b: 0, a: 0 }
  const mix = (t: number, b: number) => (t * top.a + b * bottom.a * (1 - top.a)) / a
  return { r: mix(top.r, bottom.r), g: mix(top.g, bottom.g), b: mix(top.b, bottom.b), a }
}

/**
 * The colour painted behind an element: its own background and its ancestors'
 * composited until one is opaque. Gradients and images are ignored, so the
 * result is flagged as approximate when one is found on the way.
 */
export function effectiveBackground(el: Element): { color: Rgba; approximate: boolean } {
  const layers: Rgba[] = []
  let approximate = false
  for (let node: Element | null = el; node; node = node.parentElement) {
    const cs = getComputedStyle(node)
    // The canvas' own dotted grid is too faint to matter; other images and gradients do.
    if (cs.backgroundImage && cs.backgroundImage !== 'none' && !node.hasAttribute('data-theme')) approximate = true
    const c = parseColor(cs.backgroundColor)
    if (c && c.a > 0) {
      layers.push(c)
      if (c.a >= 0.995) break
    }
  }
  let color: Rgba = { r: 255, g: 255, b: 255, a: 1 }
  for (let i = layers.length - 1; i >= 0; i--) color = over(layers[i], color)
  return { color: { ...color, a: 1 }, approximate }
}

export interface Contrast {
  ratio: number
  /** Large text (24 px, or 18.66 px bold) needs less contrast. */
  large: boolean
  level: 'AAA' | 'AA' | 'baixo'
  approximate: boolean
  fg: Rgba
  bg: Rgba
}

/** WCAG contrast of an element's text against what is painted behind it. */
export function textContrast(el: Element): Contrast | null {
  const cs = getComputedStyle(el)
  const fg0 = parseColor(cs.color)
  if (!fg0) return null
  const { color: bg, approximate } = effectiveBackground(el)
  const fg = { ...over(fg0, bg), a: 1 }
  const ratio = contrastRatio(toHex(fg), toHex(bg))
  const size = parseFloat(cs.fontSize) || 16
  const weight = Number(cs.fontWeight) || 400
  const large = size >= 24 || (size >= 18.66 && weight >= 700)
  const level = large ? (ratio >= 4.5 ? 'AAA' : ratio >= 3 ? 'AA' : 'baixo') : ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'baixo'
  return { ratio, large, level, approximate, fg, bg }
}

/** 12,4 (Brazilian decimal comma). */
export function formatRatio(n: number): string {
  return (Math.round(n * 10) / 10).toFixed(1).replace('.', ',')
}
