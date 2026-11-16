/** Box model and distance measurements, all in viewport pixels. */

export interface Edges {
  top: number
  right: number
  bottom: number
  left: number
}

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface BoxMetrics {
  /** Border box, as getBoundingClientRect() reports it. */
  border: Rect
  margin: Edges
  borderWidth: Edges
  padding: Edges
}

const num = (v: string) => parseFloat(v) || 0

export function readBox(el: Element): BoxMetrics {
  const r = el.getBoundingClientRect()
  const cs = getComputedStyle(el)
  return {
    border: { x: r.left, y: r.top, width: r.width, height: r.height },
    margin: { top: num(cs.marginTop), right: num(cs.marginRight), bottom: num(cs.marginBottom), left: num(cs.marginLeft) },
    borderWidth: {
      top: num(cs.borderTopWidth),
      right: num(cs.borderRightWidth),
      bottom: num(cs.borderBottomWidth),
      left: num(cs.borderLeftWidth),
    },
    padding: { top: num(cs.paddingTop), right: num(cs.paddingRight), bottom: num(cs.paddingBottom), left: num(cs.paddingLeft) },
  }
}

export function inset(r: Rect, e: Edges): Rect {
  return {
    x: r.x + e.left,
    y: r.y + e.top,
    width: Math.max(0, r.width - e.left - e.right),
    height: Math.max(0, r.height - e.top - e.bottom),
  }
}

/** Grows a rect; negative margins are drawn as zero, like the browser DevTools do. */
export function outset(r: Rect, e: Edges): Rect {
  const t = Math.max(0, e.top)
  const ri = Math.max(0, e.right)
  const b = Math.max(0, e.bottom)
  const l = Math.max(0, e.left)
  return { x: r.x - l, y: r.y - t, width: r.width + l + ri, height: r.height + t + b }
}

export function boxRects(m: BoxMetrics) {
  const padding = inset(m.border, m.borderWidth)
  return {
    margin: outset(m.border, m.margin),
    border: m.border,
    padding,
    content: inset(padding, m.padding),
  }
}

export interface Guide {
  x1: number
  y1: number
  x2: number
  y2: number
  /** Distance in px. */
  value: number
}

const contains = (a: Rect, b: Rect) => a.x <= b.x && a.y <= b.y && a.x + a.width >= b.x + b.width && a.y + a.height >= b.y + b.height

/**
 * Red guides between two boxes (Figma-style "hold Alt"): the gaps between
 * them, or, when one sits inside the other, the space on each side.
 */
export function distanceGuides(a: Rect, b: Rect): Guide[] {
  const guides: Guide[] = []
  const aR = a.x + a.width
  const aB = a.y + a.height
  const bR = b.x + b.width
  const bB = b.y + b.height

  if (contains(b, a) || contains(a, b)) {
    const [inner, outer] = contains(b, a) ? [a, b] : [b, a]
    const iR = inner.x + inner.width
    const iB = inner.y + inner.height
    const oR = outer.x + outer.width
    const oB = outer.y + outer.height
    const cx = inner.x + inner.width / 2
    const cy = inner.y + inner.height / 2
    if (inner.y - outer.y > 0.5) guides.push({ x1: cx, y1: outer.y, x2: cx, y2: inner.y, value: inner.y - outer.y })
    if (oB - iB > 0.5) guides.push({ x1: cx, y1: iB, x2: cx, y2: oB, value: oB - iB })
    if (inner.x - outer.x > 0.5) guides.push({ x1: outer.x, y1: cy, x2: inner.x, y2: cy, value: inner.x - outer.x })
    if (oR - iR > 0.5) guides.push({ x1: iR, y1: cy, x2: oR, y2: cy, value: oR - iR })
    return guides
  }

  // Vertical position for a horizontal guide: the middle of the overlap, or a's middle.
  const overlapTop = Math.max(a.y, b.y)
  const overlapBottom = Math.min(aB, bB)
  const gy = overlapBottom > overlapTop ? (overlapTop + overlapBottom) / 2 : a.y + a.height / 2
  const overlapLeft = Math.max(a.x, b.x)
  const overlapRight = Math.min(aR, bR)
  const gx = overlapRight > overlapLeft ? (overlapLeft + overlapRight) / 2 : a.x + a.width / 2

  if (b.x >= aR) guides.push({ x1: aR, y1: gy, x2: b.x, y2: gy, value: b.x - aR })
  else if (a.x >= bR) guides.push({ x1: bR, y1: gy, x2: a.x, y2: gy, value: a.x - bR })
  if (b.y >= aB) guides.push({ x1: gx, y1: aB, x2: gx, y2: b.y, value: b.y - aB })
  else if (a.y >= bB) guides.push({ x1: gx, y1: bB, x2: gx, y2: a.y, value: a.y - bB })

  // Overlapping boxes: offsets between the matching edges.
  if (!guides.length) {
    if (Math.abs(b.y - a.y) > 0.5) guides.push({ x1: gx, y1: Math.min(a.y, b.y), x2: gx, y2: Math.max(a.y, b.y), value: Math.abs(b.y - a.y) })
    if (Math.abs(b.x - a.x) > 0.5) guides.push({ x1: Math.min(a.x, b.x), y1: gy, x2: Math.max(a.x, b.x), y2: gy, value: Math.abs(b.x - a.x) })
  }
  return guides
}

/** 240, 240,5 (Brazilian decimal comma, at most two decimals). */
export function formatPx(n: number): string {
  const r = Math.round(n * 100) / 100
  return String(r).replace('.', ',')
}

/** "240 × 120" */
export function formatSize(width: number, height: number): string {
  return `${formatPx(width)} × ${formatPx(height)}`
}
