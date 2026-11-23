import { useEffect, useRef, useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface FallingWordsProps {
  text?: string
  /** Strength of gravity. */
  gravity?: number
  /** How much a word bounces when it lands or hits a wall, 0 to 1. */
  bounce?: number
  className?: string
}

type Body = { x: number; y: number; vx: number; vy: number; w: number; h: number; hx: number; hy: number; rot: number; spin: number; grab: boolean }

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

/**
 * A sentence that falls apart: a click drops every word, which tumbles down
 * and piles up at the bottom of the box (boxes with gravity, bounce, walls and
 * stacking, no physics library). Once they are down you can grab a word with
 * the mouse or a finger, drag it anywhere and let go to throw it: it keeps the
 * speed of your hand, spins, bounces off the walls and lands on the pile. A
 * second click on the button flies them back into the sentence. The words are
 * real text, written in place by transforms; the button says what a click
 * does. With reduced motion the words jump to the pile and cannot be thrown.
 */
export function FallingWords({
  text = 'Às vezes as palavras simplesmente caem da frase',
  gravity = 1,
  bounce = 0.4,
  className = '',
}: FallingWordsProps) {
  const reduce = useReducedMotionConfig() ?? false
  const box = useRef<HTMLDivElement>(null)
  const refs = useRef<Array<HTMLSpanElement | null>>([])
  const bodies = useRef<Body[]>([])
  const wake = useRef<() => void>(() => {})
  const held = useRef<{ i: number; dx: number; dy: number; lx: number; ly: number; lt: number; vx: number; vy: number } | null>(null)
  const [fallen, setFallen] = useState(false)
  const words = text.split(/\s+/).filter(Boolean)

  /** The pointer in the box's own pixels (undoes the scale of a reduced card). */
  const point = (e: React.PointerEvent) => {
    const area = box.current!
    const r = area.getBoundingClientRect()
    const k = r.width / (area.offsetWidth || r.width)
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
  }

  useEffect(() => {
    const area = box.current
    if (!area) return
    const els = refs.current
    if (!fallen) {
      held.current = null
      bodies.current = []
      els.forEach((el) => {
        if (!el) return
        el.style.transition = reduce ? 'none' : 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)'
        el.style.transform = ''
      })
      return
    }
    const W = area.clientWidth
    const H = area.clientHeight
    const list: Body[] = els.slice(0, words.length).map((el, i) => {
      const hx = el?.offsetLeft ?? 0
      const hy = el?.offsetTop ?? 0
      return { x: hx, y: hy, vx: ((i * 37) % 7) - 3, vy: -2 - (i % 3), w: el?.offsetWidth ?? 40, h: el?.offsetHeight ?? 24, hx, hy, rot: 0, spin: ((i * 53) % 11) - 5, grab: false }
    })
    bodies.current = list
    els.forEach((el) => el && (el.style.transition = 'none'))

    const write = (b: Body, i: number) => {
      const el = els[i]
      if (el) el.style.transform = `translate(${(b.x - b.hx).toFixed(1)}px, ${(b.y - b.hy).toFixed(1)}px) rotate(${b.rot.toFixed(1)}deg)`
    }
    const step = () => {
      let moving = false
      for (const b of list) {
        if (b.grab) continue
        b.vy += 0.6 * gravity
        b.x += b.vx
        b.y += b.vy
        b.vx *= 0.995
        if (b.x < 0) (b.x = 0), (b.vx = -b.vx * bounce)
        if (b.x + b.w > W) (b.x = W - b.w), (b.vx = -b.vx * bounce)
        if (b.y < 0) (b.y = 0), (b.vy = Math.abs(b.vy) * bounce)
        const onFloor = b.y + b.h >= H
        if (onFloor) {
          b.y = H - b.h
          b.vy = Math.abs(b.vy) > 1.2 ? -b.vy * bounce : 0
          b.vx *= 0.82
          b.rot *= 0.8
        } else b.rot += b.vx * 0.9 + b.spin * 0.05
      }
      // Stack: push overlapping boxes apart (the higher one rests on the lower). A held word passes through.
      for (let pass = 0; pass < 3; pass++)
        for (let i = 0; i < list.length; i++)
          for (let j = i + 1; j < list.length; j++) {
            const a = list[i]
            const c = list[j]
            if (a.grab || c.grab) continue
            const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x)
            const oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y)
            if (ox <= 0 || oy <= 0) continue
            const [top, low] = a.y < c.y ? [a, c] : [c, a]
            if (oy < ox) {
              top.y = low.y - top.h
              if (top.vy > 0) top.vy = -top.vy * bounce * 0.5
            } else {
              const dir = top.x < low.x ? -1 : 1
              top.x += dir * ox * 0.5
              low.x -= dir * ox * 0.5
            }
          }
      list.forEach((b, i) => {
        if (b.grab || Math.abs(b.vx) + Math.abs(b.vy) > 0.15 || Math.abs(b.rot) > 0.4) moving = true
        write(b, i)
      })
      return moving
    }

    if (reduce) {
      for (let n = 0; n < 400 && step(); n++);
      return
    }
    let frame = 0
    let frames = 0
    const tick = () => {
      frames++
      frame = step() && frames < 2400 ? requestAnimationFrame(tick) : 0
    }
    // Letting go of a word wakes the loop again after it has settled.
    wake.current = () => {
      frames = 0
      if (!frame) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      wake.current = () => {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallen, text, gravity, bounce, reduce])

  const grab = (e: React.PointerEvent<HTMLSpanElement>, i: number) => {
    const b = bodies.current[i]
    if (!fallen || reduce || !b) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = point(e)
    held.current = { i, dx: p.x - b.x, dy: p.y - b.y, lx: p.x, ly: p.y, lt: performance.now(), vx: 0, vy: 0 }
    b.grab = true
    b.vx = 0
    b.vy = 0
    wake.current()
  }
  const drag = (e: React.PointerEvent<HTMLSpanElement>, i: number) => {
    const h = held.current
    const b = bodies.current[i]
    if (!h || h.i !== i || !b || !box.current) return
    const p = point(e)
    const now = performance.now()
    const dt = Math.max(8, now - h.lt)
    // Speed of the hand, in px per frame, smoothed over the last moves.
    h.vx = h.vx * 0.5 + ((p.x - h.lx) / dt) * 16 * 0.5
    h.vy = h.vy * 0.5 + ((p.y - h.ly) / dt) * 16 * 0.5
    h.lx = p.x
    h.ly = p.y
    h.lt = now
    b.x = clamp(p.x - h.dx, 0, box.current.clientWidth - b.w)
    b.y = clamp(p.y - h.dy, 0, box.current.clientHeight - b.h)
  }
  const drop = (i: number) => {
    const h = held.current
    const b = bodies.current[i]
    if (!h || h.i !== i || !b) return
    // A hand that stopped before letting go throws nothing.
    const stale = performance.now() - h.lt > 90
    b.grab = false
    b.vx = stale ? 0 : clamp(h.vx, -42, 42)
    b.vy = stale ? 0 : clamp(h.vy, -42, 42)
    b.spin = clamp(b.vx, -8, 8)
    held.current = null
    wake.current()
  }

  return (
    <div className={`flex w-[min(560px,100%)] max-w-full flex-col items-center gap-3 ${className}`}>
      <div ref={box} className="relative h-72 w-full overflow-hidden rounded-2xl border border-border bg-surface">
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-primary/10 to-transparent" />
        <p className="m-0 flex flex-wrap justify-center gap-x-1.5 gap-y-1 px-6 pt-10 text-center text-2xl font-semibold tracking-tight text-fg">
          {words.map((word, i) => (
            <span
              key={i}
              ref={(el) => {
                refs.current[i] = el
              }}
              onPointerDown={(e) => grab(e, i)}
              onPointerMove={(e) => drag(e, i)}
              onPointerUp={() => drop(i)}
              onPointerCancel={() => drop(i)}
              className={`inline-block rounded-lg border px-2 py-0.5 will-change-transform select-none ${
                fallen && !reduce ? 'cursor-grab touch-none border-border-strong bg-surface-elevated shadow-md active:cursor-grabbing' : 'border-transparent'
              }`}
            >
              {word}
            </span>
          ))}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setFallen((f) => !f)}
          className="h-control-md rounded-md border border-border-strong bg-surface-elevated px-3 text-sm font-medium text-fg hover:bg-muted"
        >
          {fallen ? 'Recolocar as palavras' : 'Derrubar as palavras'}
        </button>
        <span className="text-xs text-fg-subtle" aria-live="polite">
          {fallen && !reduce ? 'Arraste uma palavra e solte para jogá-la.' : 'Depois de cair, as palavras podem ser jogadas.'}
        </span>
      </div>
    </div>
  )
}
