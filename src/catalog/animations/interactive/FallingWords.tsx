import { useEffect, useRef, useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface FallingWordsProps {
  text?: string
  /** Strength of gravity. */
  gravity?: number
  /** How much a word bounces when it lands, 0 to 1. */
  bounce?: number
  className?: string
}

type Body = { x: number; y: number; vx: number; vy: number; w: number; h: number; hx: number; hy: number; spin: number }

/**
 * A sentence that falls apart: a click drops every word, which tumbles down
 * and piles up at the bottom of the box (simple boxes with gravity, bounce
 * and stacking, no physics library). Another click flies them back into the
 * sentence. The words are real text, written in place by transforms; the
 * button says what a click does. With reduced motion the words jump straight
 * to the pile and back.
 */
export function FallingWords({
  text = 'Às vezes as palavras simplesmente caem da frase',
  gravity = 1,
  bounce = 0.3,
  className = '',
}: FallingWordsProps) {
  const reduce = useReducedMotionConfig() ?? false
  const box = useRef<HTMLDivElement>(null)
  const refs = useRef<Array<HTMLSpanElement | null>>([])
  const [fallen, setFallen] = useState(false)
  const words = text.split(/\s+/).filter(Boolean)

  useEffect(() => {
    const area = box.current
    if (!area) return
    const W = area.clientWidth
    const H = area.clientHeight
    const bodies: Body[] = refs.current.slice(0, words.length).map((el, i) => {
      const hx = el?.offsetLeft ?? 0
      const hy = el?.offsetTop ?? 0
      return { x: hx, y: hy, vx: ((i * 37) % 7) - 3, vy: -2 - (i % 3), w: el?.offsetWidth ?? 40, h: el?.offsetHeight ?? 24, hx, hy, spin: ((i * 53) % 11) - 5 }
    })
    const write = (b: Body, i: number, k: number) => {
      const el = refs.current[i]
      if (el) el.style.transform = `translate(${(b.x - b.hx).toFixed(1)}px, ${(b.y - b.hy).toFixed(1)}px) rotate(${(b.spin * k).toFixed(1)}deg)`
    }
    if (!fallen) {
      refs.current.forEach((el) => {
        if (!el) return
        el.style.transition = reduce ? 'none' : 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)'
        el.style.transform = ''
      })
      return
    }
    refs.current.forEach((el) => el && (el.style.transition = 'none'))
    let frame = 0
    const step = () => {
      let moving = false
      for (const b of bodies) {
        b.vy += 0.6 * gravity
        b.x += b.vx
        b.y += b.vy
        b.vx *= 0.99
        if (b.x < 0) (b.x = 0), (b.vx = -b.vx * bounce)
        if (b.x + b.w > W) (b.x = W - b.w), (b.vx = -b.vx * bounce)
        if (b.y + b.h > H) {
          b.y = H - b.h
          b.vy = Math.abs(b.vy) > 1 ? -b.vy * bounce : 0
          b.vx *= 0.8
        }
      }
      // Stack: push overlapping boxes apart vertically (the higher one rests on the lower).
      for (let pass = 0; pass < 3; pass++)
        for (let i = 0; i < bodies.length; i++)
          for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i]
            const c = bodies[j]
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
      bodies.forEach((b, i) => {
        if (Math.abs(b.vx) + Math.abs(b.vy) > 0.15) moving = true
        write(b, i, 1)
      })
      return moving
    }
    if (reduce) {
      for (let n = 0; n < 400 && step(); n++);
      return
    }
    let frames = 0
    const tick = () => {
      frames++
      frame = step() && frames < 900 ? requestAnimationFrame(tick) : 0
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallen, text, gravity, bounce, reduce])

  return (
    <div className={`flex w-[min(520px,100%)] max-w-full flex-col items-center gap-3 ${className}`}>
      <div ref={box} className="relative h-56 w-full overflow-hidden rounded-2xl border border-border bg-surface">
        <p className="m-0 flex flex-wrap justify-center gap-x-2 gap-y-1 p-6 text-center text-xl font-semibold tracking-tight text-fg">
          {words.map((word, i) => (
            <span
              key={i}
              ref={(el) => {
                refs.current[i] = el
              }}
              className="inline-block will-change-transform"
            >
              {word}
            </span>
          ))}
        </p>
      </div>
      <button
        type="button"
        onClick={() => setFallen((f) => !f)}
        className="h-control-md rounded-md border border-border-strong bg-surface-elevated px-3 text-sm font-medium text-fg hover:bg-muted"
      >
        {fallen ? 'Recolocar as palavras' : 'Derrubar as palavras'}
      </button>
    </div>
  )
}
