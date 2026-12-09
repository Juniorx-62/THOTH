import { useEffect, useRef, type PointerEvent } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface EchoTextProps {
  text?: string
  /** Number of ghost copies behind the text. */
  echoes?: number
  /** How far the echoes trail, in px. */
  offset?: number
  /** Holds the drift. */
  paused?: boolean
  className?: string
}

/**
 * Ghost copies trail behind a word and settle into it. The text leans toward
 * the pointer and each echo catches up a little later; with the mouse away,
 * the echoes drift on a slow figure of eight. A single frame loop writes the
 * transforms. The echoes are hidden from screen readers; with reduced motion
 * they stay stacked under the text.
 */
export function EchoText({
  text = 'Eco',
  echoes = 8,
  offset = 28,
  paused = false,
  className = '',
}: EchoTextProps) {
  const reduce = useReducedMotionConfig() ?? false
  const refs = useRef<Array<HTMLSpanElement | null>>([])
  const target = useRef<null | { x: number; y: number }>(null)
  const settings = useRef({ offset, paused, reduce })
  settings.current = { offset, paused, reduce }

  useEffect(() => {
    const pos = Array.from({ length: echoes + 1 }, () => ({ x: 0, y: 0 }))
    let frame = 0
    let t = 0
    let last = 0
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      const { offset: o, paused: hold, reduce: still } = settings.current
      if (!hold) t += dt
      const goal = still ? { x: 0, y: 0 } : (target.current ?? { x: Math.sin(t * 0.9) * o, y: Math.sin(t * 1.8) * o * 0.35 })
      pos.forEach((p, i) => {
        const lead = i === 0 ? goal : pos[i - 1]
        const k = 1 - Math.exp(-dt * (i === 0 ? 10 : 7))
        p.x += (lead.x - p.x) * k
        p.y += (lead.y - p.y) * k
        const el = refs.current[i]
        if (el) el.style.transform = `translate(${(i === 0 ? p.x * 0.4 : p.x).toFixed(1)}px, ${(i === 0 ? p.y * 0.4 : p.y).toFixed(1)}px)`
      })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [echoes])

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const o = settings.current.offset
    target.current = { x: ((e.clientX - r.left) / r.width - 0.5) * 2 * o, y: ((e.clientY - r.top) / r.height - 0.5) * 2 * o }
  }

  return (
    <div onPointerMove={move} onPointerLeave={() => (target.current = null)} className={`relative grid place-items-center px-12 py-10 select-none ${className}`}>
      {Array.from({ length: echoes }, (_, k) => {
        const i = echoes - k
        return (
          <span
            key={i}
            aria-hidden
            ref={(el) => {
              refs.current[i] = el
            }}
            className="absolute text-5xl font-semibold sm:text-7xl tracking-tight text-primary-emphasis"
            style={{ opacity: 0.6 * Math.pow(0.75, i - 1) }}
          >
            {text}
          </span>
        )
      })}
      <span
        ref={(el) => {
          refs.current[0] = el
        }}
        className="relative text-5xl font-semibold sm:text-7xl tracking-tight text-fg"
      >
        {text}
      </span>
    </div>
  )
}
