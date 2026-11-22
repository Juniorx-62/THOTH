import { useEffect, useRef, type PointerEvent } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface ReactiveLettersProps {
  text?: string
  /** How far from the pointer letters react, in px. */
  radius?: number
  /** How high the nearest letters rise, in px. */
  lift?: number
  /** Lift raises the nearest letters; grow swells them like a lens. */
  effect?: 'lift' | 'grow'
  /** Letters near the pointer get bolder (needs a variable font, like Geist). */
  weight?: boolean
  className?: string
}

/** Font weight far from the pointer and right under it. */
const LIGHT = 300
const HEAVY = 820

/**
 * A title whose letters react to the pointer: the closest ones get bolder and
 * rise (leaning a little away from it), then settle back. Each letter is moved with transform and its
 * weight set directly (no React render per frame); the loop stops when every
 * letter is back in place. Screen readers get the plain text.
 */
export function ReactiveLetters({
  text = 'Tipografia viva',
  radius = 120,
  lift = 10,
  weight = true,
  effect = 'lift',
  className = '',
}: ReactiveLettersProps) {
  const reduce = useReducedMotionConfig() ?? false
  const root = useRef<HTMLParagraphElement>(null)
  const letters = useRef<Array<HTMLSpanElement | null>>([])
  const settings = useRef({ radius, lift, weight, reduce, effect })
  settings.current = { radius, lift, weight, reduce, effect }
  const live = useRef({
    pointer: null as null | { x: number; y: number },
    /** Resting centre of each letter, in the title's own pixels. */
    centres: [] as Array<{ x: number; y: number }>,
    /** Current values per letter: x, y, weight (0 to 1). */
    state: [] as Array<{ x: number; y: number; w: number }>,
    frame: 0,
    last: 0,
    visible: true,
  })

  const measure = () => {
    const el = root.current
    if (!el) return
    const s = live.current
    s.centres = letters.current.map((l) => (l ? { x: l.offsetLeft + l.offsetWidth / 2, y: l.offsetTop + l.offsetHeight / 2 } : { x: 0, y: 0 }))
    s.state = s.centres.map((_, i) => s.state[i] ?? { x: 0, y: 0, w: 0 })
  }

  const tick = (now: number) => {
    const s = live.current
    const { radius: R, lift: L, weight: bold, reduce: still } = settings.current
    const dt = s.last ? Math.min(0.05, (now - s.last) / 1000) : 1 / 60
    s.last = now
    const ease = still ? 1 : 1 - Math.exp(-dt * 12)
    let moving = false
    letters.current.forEach((el, i) => {
      const c = s.centres[i]
      const st = s.state[i]
      if (!el || !c || !st) return
      let gx = 0
      let gy = 0
      let gw = 0
      if (s.pointer) {
        const dx = c.x - s.pointer.x
        const dy = c.y - s.pointer.y
        const d = Math.hypot(dx, dy)
        if (d < R) {
          const f = 1 - d / R
          gw = f * f * (3 - 2 * f) // smoothstep
          // Reduced motion: letters only change weight, they do not move.
          if (!still && d > 0.01) {
            gx = (dx / d) * L * gw * 0.35
            gy = -L * gw
          }
        }
      }
      st.x += (gx - st.x) * ease
      st.y += (gy - st.y) * ease
      st.w += ((bold || settings.current.effect === 'grow' ? gw : 0) - st.w) * ease
      if (Math.abs(gx - st.x) + Math.abs(gy - st.y) > 0.05 || Math.abs((bold ? gw : 0) - st.w) > 0.002) moving = true
      el.style.transform =
        settings.current.effect === 'grow' && !still ? `scale(${(1 + st.w * 0.45).toFixed(3)})` : `translate(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px)`
      el.style.fontWeight = String(Math.round(LIGHT + (HEAVY - LIGHT) * (bold ? st.w : 0)))
    })
    if (moving && s.visible && !document.hidden) s.frame = requestAnimationFrame(tick)
    else {
      s.frame = 0
      s.last = 0
    }
  }
  const wake = () => {
    const s = live.current
    if (!s.frame && s.visible && !document.hidden) s.frame = requestAnimationFrame(tick)
  }

  useEffect(() => {
    const el = root.current
    const s = live.current
    if (!el) return
    measure()
    // Re-measure when the layout changes (resize, web font loaded).
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    document.fonts?.ready.then(measure).catch(() => {})
    const io = new IntersectionObserver(([entry]) => {
      s.visible = entry.isIntersecting
      if (s.visible) wake()
    })
    io.observe(el)
    const onVisibility = () => !document.hidden && wake()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      cancelAnimationFrame(s.frame)
      s.frame = 0
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // New text: measure the new letters (and let the old effect settle).
  useEffect(() => {
    measure()
    wake()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, weight, reduce])

  const track = (e: PointerEvent<HTMLParagraphElement>) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const scale = r.width / el.offsetWidth || 1
    live.current.pointer = { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }
    wake()
  }
  const leave = () => {
    live.current.pointer = null
    wake()
  }

  // Words stay whole when the title wraps; each letter is its own span.
  let index = 0
  return (
    <p
      ref={root}
      onPointerMove={track}
      onPointerDown={track}
      onPointerUp={(e) => e.pointerType !== 'mouse' && leave()}
      onPointerLeave={leave}
      onPointerCancel={leave}
      className={`relative cursor-default px-6 py-8 text-center text-3xl leading-tight tracking-tight text-fg touch-pan-y select-none sm:text-4xl ${className}`}
      style={{ fontWeight: LIGHT }}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(' ').map((word, w) => (
          <span key={w}>
            {w > 0 && ' '}
            <span className="inline-block whitespace-nowrap">
              {[...word].map((ch) => {
                const i = index++
                return (
                  <span
                    key={i}
                    ref={(el) => {
                      letters.current[i] = el
                    }}
                    className="inline-block will-change-transform"
                  >
                    {ch}
                  </span>
                )
              })}
            </span>
          </span>
        ))}
      </span>
    </p>
  )
}
