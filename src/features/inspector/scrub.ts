/**
 * Drag-to-change numbers (Figma/Blender "scrubbing"): press on a label or a
 * field and drag sideways. Shift moves 10× faster, Alt 10× finer.
 */

export interface ScrubOptions {
  /** Value at the start of the drag. */
  value: () => number
  onChange: (value: number) => void
  step?: number
  min?: number
  max?: number
  /** Pointer travel, in px, for one step (default 2). */
  sensitivity?: number
  /** Movement before a press becomes a drag (default 3 px). */
  threshold?: number
  onStart?: () => void
  /** `moved` is false for a plain click/tap; `cancelled` when the browser took over (touch scroll). */
  onEnd?: (moved: boolean, cancelled: boolean) => void
}

export const modifierFactor = (e: { shiftKey: boolean; altKey: boolean }) => (e.shiftKey ? 10 : e.altKey ? 0.1 : 1)

export function decimalsOf(n: number): number {
  if (!Number.isFinite(n)) return 0
  const s = String(n)
  if (s.includes('e-')) return Number(s.split('e-')[1])
  return s.includes('.') ? s.split('.')[1].length : 0
}

/** Rounds to a multiple of `q` without floating-point noise (0.1 + 0.2). */
export function roundTo(v: number, q: number): number {
  if (!q) return v
  return Number((Math.round(v / q) * q).toFixed(Math.min(6, decimalsOf(q))))
}

export function clampValue(v: number, min = -Infinity, max = Infinity): number {
  return Math.min(max, Math.max(min, v))
}

let locks = 0
let saved: { cursor: string; select: string } | null = null

/** No text selection and an ew-resize cursor everywhere while a drag runs. */
export function lockPointerStyle(cursor = 'ew-resize') {
  if (locks++ === 0) {
    saved = { cursor: document.documentElement.style.cursor, select: document.body.style.userSelect }
    document.documentElement.style.cursor = cursor
    document.body.style.userSelect = 'none'
    document.body.style.setProperty('-webkit-user-select', 'none')
    window.getSelection()?.removeAllRanges()
  }
  return () => {
    if (--locks === 0 && saved) {
      document.documentElement.style.cursor = saved.cursor
      document.body.style.userSelect = saved.select
      document.body.style.removeProperty('-webkit-user-select')
      saved = null
    }
  }
}

/**
 * Starts a scrub from a pointerdown. The element captures the pointer, so the
 * drag keeps going outside it; a press that never moves is reported as a click.
 */
export function beginScrub(e: PointerEvent, el: HTMLElement, o: ScrubOptions): void {
  const pointerId = e.pointerId
  const step = o.step ?? 1
  const sensitivity = o.sensitivity ?? 2
  const threshold = o.threshold ?? 3
  const startX = e.clientX
  const startY = e.clientY
  let originX = e.clientX
  let originValue = o.value()
  let last = originValue
  let factor = modifierFactor(e)
  let scrubbing = false
  let unlock: (() => void) | null = null

  try {
    el.setPointerCapture(pointerId)
  } catch {
    /* pointer already gone */
  }

  const move = (ev: PointerEvent) => {
    if (ev.pointerId !== pointerId) return
    if (!scrubbing) {
      const dx = Math.abs(ev.clientX - startX)
      // A mostly vertical move is a scroll attempt (touch) or nothing: ignore it.
      if (dx < threshold || dx < Math.abs(ev.clientY - startY)) return
      scrubbing = true
      originX = ev.clientX
      unlock = lockPointerStyle()
      o.onStart?.()
    }
    const f = modifierFactor(ev)
    if (f !== factor) {
      // Modifier pressed or released mid-drag: continue from here, no jump.
      factor = f
      originX = ev.clientX
      originValue = last
    }
    const q = step * factor
    const steps = Math.round((ev.clientX - originX) / sensitivity)
    const next = clampValue(roundTo(originValue + steps * q, q), o.min, o.max)
    if (next !== last) {
      last = next
      o.onChange(next)
    }
  }

  // Alt on Windows opens the browser menu when released: keep it for the drag.
  const keys = (ev: KeyboardEvent) => {
    if (ev.key === 'Alt') ev.preventDefault()
  }

  const end = (ev: PointerEvent) => {
    if (ev.pointerId !== pointerId) return
    el.removeEventListener('pointermove', move)
    el.removeEventListener('pointerup', end)
    el.removeEventListener('pointercancel', end)
    el.removeEventListener('lostpointercapture', end)
    window.removeEventListener('keydown', keys, true)
    window.removeEventListener('keyup', keys, true)
    unlock?.()
    if (scrubbing) {
      // The click that follows a drag must not focus or toggle anything.
      const stop = (c: Event) => {
        c.stopPropagation()
        c.preventDefault()
      }
      el.addEventListener('click', stop, { capture: true, once: true })
      setTimeout(() => el.removeEventListener('click', stop, { capture: true }), 0)
    }
    o.onEnd?.(scrubbing, ev.type === 'pointercancel')
  }

  el.addEventListener('pointermove', move)
  el.addEventListener('pointerup', end)
  el.addEventListener('pointercancel', end)
  el.addEventListener('lostpointercapture', end)
  window.addEventListener('keydown', keys, true)
  window.addEventListener('keyup', keys, true)
}

/** "16", "16.5", "-2" or with a decimal comma. */
export function parseNumber(text: string): number | null {
  const t = text.trim().replace(',', '.')
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return null
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}

/** "16px" → { value: 16, unit: 'px' }; "auto" → null. */
export function parseCssNumber(text: string): { value: number; unit: string } | null {
  const m = /^\s*([-+]?(?:\d+\.?\d*|\.\d+))\s*([a-z%]*)\s*$/i.exec(text.replace(',', '.'))
  if (!m) return null
  return { value: Number(m[1]), unit: m[2].toLowerCase() }
}

export function formatNumber(n: number, comma = false, maxDecimals = 3): string {
  const s = String(Number(n.toFixed(maxDecimals)))
  return comma ? s.replace('.', ',') : s
}
