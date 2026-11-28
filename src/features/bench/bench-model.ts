import type { BenchItem } from '~/data/stores/bench'

/**
 * Pure geometry and ordering for the bench (no React, no storage of the pieces).
 *
 * A piece is the stored `BenchItem` (uid, id, x, y, locked) plus optional extras
 * written by the workspace: width, height, a custom name and a hidden flag. The
 * extras are optional on purpose: a bench saved before they existed has none,
 * and every one of them falls back to what the old bench showed.
 */
export interface Piece extends BenchItem {
  w?: number
  h?: number
  name?: string
  hidden?: boolean
}

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

/** The camera: where the world origin sits on screen (pixels) and the zoom. */
export interface View {
  x: number
  y: number
  zoom: number
}

export type Handle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'
export type AlignMode = 'left' | 'hcenter' | 'right' | 'top' | 'vmiddle' | 'bottom'
export type OrderMove = 'forward' | 'backward' | 'front' | 'back'

/** A snap line: `axis: 'x'` is a vertical line at x = pos, from y = from to y = to. */
export interface Guide {
  axis: 'x' | 'y'
  pos: number
  from: number
  to: number
}

export const DEFAULT_W = 340
/** Height used for snapping and bounds before the piece has been measured on screen. */
export const FALLBACK_H = 160
export const MIN_W = 120
export const MIN_H = 72
export const MAX_SIZE = 4000
export const WORLD_LIMIT = 50000
export const VIEW_MIN_ZOOM = 0.1
export const VIEW_MAX_ZOOM = 4
/** Where an empty or old bench opens: a little off the corner, at 100%. */
export const HOME_VIEW: View = { x: 24, y: 24, zoom: 1 }

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
export const clampZoom = (z: number) => clamp(Math.round(z * 1000) / 1000, VIEW_MIN_ZOOM, VIEW_MAX_ZOOM)
export const clampPos = (n: number) => clamp(Math.round(n), -WORLD_LIMIT, WORLD_LIMIT)
export const clampW = (n: number) => clamp(Math.round(n), MIN_W, MAX_SIZE)
export const clampH = (n: number) => clamp(Math.round(n), MIN_H, MAX_SIZE)

export function pieceRect(p: Piece, measuredH?: number): Rect {
  return { x: p.x, y: p.y, w: p.w ?? DEFAULT_W, h: p.h ?? measuredH ?? FALLBACK_H }
}

export function boundsOf(rects: Rect[]): Rect | null {
  if (rects.length === 0) return null
  let x1 = Infinity
  let y1 = Infinity
  let x2 = -Infinity
  let y2 = -Infinity
  for (const r of rects) {
    x1 = Math.min(x1, r.x)
    y1 = Math.min(y1, r.y)
    x2 = Math.max(x2, r.x + r.w)
    y2 = Math.max(y2, r.y + r.h)
  }
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 }
}

export const intersects = (a: Rect, b: Rect) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y

export const toWorld = (view: View, sx: number, sy: number) => ({ x: (sx - view.x) / view.zoom, y: (sy - view.y) / view.zoom })
export const toScreen = (view: View, wx: number, wy: number) => ({ x: wx * view.zoom + view.x, y: wy * view.zoom + view.y })

/** Changes the zoom keeping the world point under the screen point (sx, sy) where it is. */
export function zoomAt(view: View, zoom: number, sx: number, sy: number): View {
  const z = clampZoom(zoom)
  const w = toWorld(view, sx, sy)
  return { x: sx - w.x * z, y: sy - w.y * z, zoom: z }
}

/** The view that shows the whole rect inside a viewport of vw × vh, never zoomed in past `maxZoom`. */
export function fitView(bounds: Rect | null, vw: number, vh: number, pad = 56, maxZoom = 1): View {
  if (!bounds || vw <= 0 || vh <= 0) return { ...HOME_VIEW }
  const zoom = clampZoom(Math.min(Math.max(vw - pad * 2, 40) / bounds.w, Math.max(vh - pad * 2, 40) / bounds.h, maxZoom))
  return { x: vw / 2 - (bounds.x + bounds.w / 2) * zoom, y: vh / 2 - (bounds.y + bounds.h / 2) * zoom, zoom }
}

export function centerOn(rect: Rect, zoom: number, vw: number, vh: number): View {
  return { x: vw / 2 - (rect.x + rect.w / 2) * zoom, y: vh / 2 - (rect.y + rect.h / 2) * zoom, zoom }
}

/** The dot spacing on screen: the grid is 24 world pixels, doubled while it would be too dense to read. */
export function gridStep(zoom: number): number {
  let step = 24 * zoom
  while (step < 14) step *= 2
  return step
}

// ---- snapping ---------------------------------------------------------------

const xLines = (r: Rect) => [r.x, r.x + r.w / 2, r.x + r.w]
const yLines = (r: Rect) => [r.y, r.y + r.h / 2, r.y + r.h]

/** Nearest line, within the threshold, to any of the candidate coordinates. */
function nearest(candidates: number[], lines: number[], threshold: number): number | null {
  let best: number | null = null
  for (const c of candidates)
    for (const l of lines) {
      const d = l - c
      if (Math.abs(d) <= threshold && (best === null || Math.abs(d) < Math.abs(best))) best = d
    }
  return best
}

/** The guides to draw for a rect that now sits on lines of other rects (extents cover both). */
export function guidesFor(rect: Rect, others: Rect[], tolerance = 0.75): Guide[] {
  const found = new Map<string, Guide>()
  const add = (axis: 'x' | 'y', pos: number, from: number, to: number) => {
    const key = `${axis}:${Math.round(pos * 2)}`
    const g = found.get(key)
    if (g) {
      g.from = Math.min(g.from, from)
      g.to = Math.max(g.to, to)
    } else found.set(key, { axis, pos, from, to })
  }
  for (const o of others) {
    for (const a of xLines(rect)) for (const b of xLines(o)) if (Math.abs(a - b) <= tolerance) add('x', b, Math.min(rect.y, o.y), Math.max(rect.y + rect.h, o.y + o.h))
    for (const a of yLines(rect)) for (const b of yLines(o)) if (Math.abs(a - b) <= tolerance) add('y', b, Math.min(rect.x, o.x), Math.max(rect.x + rect.w, o.x + o.w))
  }
  return [...found.values()]
}

/** Moves a rect onto the nearest edges and centers of the others (when within the threshold). */
export function snapMove(moving: Rect, others: Rect[], threshold: number): { dx: number; dy: number; guides: Guide[] } {
  const xs = others.flatMap(xLines)
  const ys = others.flatMap(yLines)
  const dx = nearest(xLines(moving), xs, threshold) ?? 0
  const dy = nearest(yLines(moving), ys, threshold) ?? 0
  const snapped = { ...moving, x: moving.x + dx, y: moving.y + dy }
  return { dx, dy, guides: guidesFor(snapped, others) }
}

/** The rect after dragging a handle by (dx, dy) world pixels; never smaller than the minimum size. */
export function resizeRect(start: Rect, handle: Handle, dx: number, dy: number): Rect {
  let { x, y, w, h } = start
  if (handle.includes('e')) w = clamp(start.w + dx, MIN_W, MAX_SIZE)
  if (handle.includes('w')) {
    w = clamp(start.w - dx, MIN_W, MAX_SIZE)
    x = start.x + start.w - w
  }
  if (handle.includes('s')) h = clamp(start.h + dy, MIN_H, MAX_SIZE)
  if (handle.includes('n')) {
    h = clamp(start.h - dy, MIN_H, MAX_SIZE)
    y = start.y + start.h - h
  }
  return { x, y, w, h }
}

/** Like `resizeRect`, then pulls the edges being moved onto lines of the others. */
export function snapResize(rect: Rect, handle: Handle, others: Rect[], threshold: number): { rect: Rect; guides: Guide[] } {
  const xs = others.flatMap(xLines)
  const ys = others.flatMap(yLines)
  let { x, y, w, h } = rect
  if (handle.includes('e')) {
    const d = nearest([x + w], xs, threshold)
    if (d !== null && w + d >= MIN_W) w += d
  }
  if (handle.includes('w')) {
    const d = nearest([x], xs, threshold)
    if (d !== null && w - d >= MIN_W) {
      x += d
      w -= d
    }
  }
  if (handle.includes('s')) {
    const d = nearest([y + h], ys, threshold)
    if (d !== null && h + d >= MIN_H) h += d
  }
  if (handle.includes('n')) {
    const d = nearest([y], ys, threshold)
    if (d !== null && h - d >= MIN_H) {
      y += d
      h -= d
    }
  }
  const out = { x, y, w, h }
  return { rect: out, guides: guidesFor(out, others) }
}

// ---- align and order --------------------------------------------------------

/** Where each rect goes when aligned to the bounds of the group. */
export function alignPositions(rects: Array<Rect & { uid: string }>, mode: AlignMode): Record<string, { x: number; y: number }> {
  const b = boundsOf(rects)
  const out: Record<string, { x: number; y: number }> = {}
  if (!b) return out
  for (const r of rects) {
    let { x, y } = r
    if (mode === 'left') x = b.x
    else if (mode === 'hcenter') x = b.x + (b.w - r.w) / 2
    else if (mode === 'right') x = b.x + b.w - r.w
    else if (mode === 'top') y = b.y
    else if (mode === 'vmiddle') y = b.y + (b.h - r.h) / 2
    else y = b.y + b.h - r.h
    out[r.uid] = { x: clampPos(x), y: clampPos(y) }
  }
  return out
}

/** The array is bottom → top (the last item is drawn on top); the list of layers shows it top → bottom. */
export function reorderToDisplayIndex<T extends { uid: string }>(items: T[], uid: string, displayIndex: number): T[] {
  const shown = [...items].reverse()
  const from = shown.findIndex((i) => i.uid === uid)
  if (from < 0) return items
  const [moved] = shown.splice(from, 1)
  shown.splice(clamp(displayIndex, 0, shown.length), 0, moved!)
  return shown.reverse()
}

/** Moves the chosen items one step (or all the way) towards the front or the back, keeping their relative order. */
export function stepOrder<T extends { uid: string }>(items: T[], uids: ReadonlySet<string>, move: OrderMove): T[] {
  const list = [...items]
  const on = (i: number) => uids.has(list[i]!.uid)
  if (move === 'front' || move === 'back') {
    const chosen = list.filter((i) => uids.has(i.uid))
    const rest = list.filter((i) => !uids.has(i.uid))
    return move === 'front' ? [...rest, ...chosen] : [...chosen, ...rest]
  }
  if (move === 'forward') {
    for (let i = list.length - 2; i >= 0; i--) if (on(i) && !on(i + 1)) [list[i], list[i + 1]] = [list[i + 1]!, list[i]!]
  } else {
    for (let i = 1; i < list.length; i++) if (on(i) && !on(i - 1)) [list[i], list[i - 1]] = [list[i - 1]!, list[i]!]
  }
  return list
}

// ---- saved view -------------------------------------------------------------

export const VIEW_KEY = 'thoth:bench:view:v1'

export interface SavedView extends View {
  /** Whether the layers and properties panels were open (desktop). */
  layers: boolean
  props: boolean
}

/** Reads a saved view; anything that is not numbers inside the limits is refused. */
export function parseView(raw: unknown): SavedView | null {
  const v = raw as Partial<SavedView> | null
  if (!v || typeof v !== 'object') return null
  if (![v.x, v.y, v.zoom].every((n) => typeof n === 'number' && Number.isFinite(n))) return null
  return {
    x: clamp(v.x!, -1e6, 1e6),
    y: clamp(v.y!, -1e6, 1e6),
    zoom: clampZoom(v.zoom!),
    layers: v.layers !== false,
    props: v.props !== false,
  }
}

export function loadView(): SavedView | null {
  try {
    const raw = window.localStorage.getItem(VIEW_KEY)
    return raw ? parseView(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

export function saveView(view: SavedView): void {
  try {
    window.localStorage.setItem(VIEW_KEY, JSON.stringify(view))
  } catch {
    // Blocked or full storage: the view is a convenience, the pieces are saved by their own store.
  }
}
