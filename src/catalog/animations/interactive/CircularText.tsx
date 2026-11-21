import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface CircularTextProps {
  /** The text around the ring. End it with a separator (•) so the loop keeps reading. */
  text?: string
  /** Seconds for one full turn. */
  lap?: number
  direction?: 'clockwise' | 'counterclockwise'
  /** What the ring does while the mouse is over it: it eases into the new pace and back. */
  onHover?: 'speed-up' | 'slow-down' | 'pause' | 'none'
  /** Lets people grab the ring and spin it; it coasts, then eases back to its pace. */
  draggable?: boolean
  /** Diameter of the ring, in px. */
  size?: number
  /** Content in the middle of the ring, such as an icon or a short label. */
  children?: ReactNode
  /** Holds the turn where it is. */
  paused?: boolean
  className?: string
}

/** How the pace changes under the mouse, as a multiple of the cruise speed. */
const HOVER_PACE = { 'speed-up': 4, 'slow-down': 0.25, pause: 0, none: 1 }

/**
 * Text set around a circle that turns on its own, like a stamp or a badge.
 * The letters are spread evenly around the ring (one span each, rotated about
 * the centre); a frame loop turns the ring by writing its transform, so React
 * never renders per frame. The loop rests off screen, in a hidden tab, while
 * paused and with reduced motion (the ring then stays still, but can still be
 * turned by hand). Screen readers get the text once, as a sentence.
 */
export function CircularText({
  text = 'role para descobrir • role para descobrir • ',
  lap = 16,
  direction = 'clockwise',
  onHover = 'speed-up',
  draggable = true,
  size = 176,
  children,
  paused = false,
  className = '',
}: CircularTextProps) {
  const reduce = useReducedMotionConfig() ?? false
  const ring = useRef<HTMLDivElement>(null)
  const settings = useRef({ lap, direction, onHover, paused, reduce })
  settings.current = { lap, direction, onHover, paused, reduce }
  const live = useRef({
    /** Current turn, in degrees. */
    angle: 0,
    /** Current speed, in degrees per second. */
    speed: 0,
    hover: false,
    drag: null as null | { pointer: number; from: number; at: number },
    frame: 0,
    last: 0,
    visible: true,
  })

  const cruise = () => {
    const { lap: seconds, direction: dir, onHover: hover, paused: hold, reduce: still } = settings.current
    if (hold || still) return 0
    const pace = (360 / Math.max(1, seconds)) * (dir === 'counterclockwise' ? -1 : 1)
    return live.current.hover ? pace * HOVER_PACE[hover] : pace
  }

  const write = () => {
    if (ring.current) ring.current.style.transform = `rotate(${live.current.angle.toFixed(2)}deg)`
  }

  const tick = (now: number) => {
    const s = live.current
    const dt = s.last ? Math.min(0.05, (now - s.last) / 1000) : 1 / 60
    s.last = now
    const target = cruise()
    if (!s.drag) {
      // Paused by the lab: stop right away. Otherwise ease into the new pace.
      if (settings.current.paused) s.speed = 0
      else s.speed += (target - s.speed) * (1 - Math.exp(-dt * 2.5))
      s.angle = (s.angle + s.speed * dt) % 360
      write()
    }
    const moving = !!s.drag || Math.abs(s.speed) > 0.01 || Math.abs(target) > 0.01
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
    const el = ring.current
    const s = live.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => {
      s.visible = entry.isIntersecting
      if (s.visible) wake()
    })
    io.observe(el)
    const onVisibility = () => !document.hidden && wake()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      cancelAnimationFrame(s.frame)
      s.frame = 0
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // A new pace, direction or pause state: let the loop pick it up.
  useEffect(() => {
    wake()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lap, direction, onHover, paused, reduce])

  /** Angle of the pointer around the ring's centre, in degrees. */
  const pointerAngle = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI
  }
  const grab = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggable) return
    e.currentTarget.setPointerCapture(e.pointerId)
    live.current.drag = { pointer: e.pointerId, from: pointerAngle(e), at: performance.now() }
    live.current.speed = 0
    wake()
  }
  const turn = (e: PointerEvent<HTMLDivElement>) => {
    const s = live.current
    if (!s.drag || s.drag.pointer !== e.pointerId) return
    const angle = pointerAngle(e)
    // The shortest way round, so crossing ±180° does not jump.
    const delta = ((angle - s.drag.from + 540) % 360) - 180
    const now = performance.now()
    const dt = Math.max(0.001, (now - s.drag.at) / 1000)
    s.angle += delta
    // Reduced motion: the ring follows the hand, but does not coast afterwards.
    s.speed = settings.current.reduce ? 0 : s.speed * 0.6 + (delta / dt) * 0.4
    s.drag = { pointer: e.pointerId, from: angle, at: now }
    write()
  }
  const release = (e: PointerEvent<HTMLDivElement>) => {
    if (live.current.drag?.pointer !== e.pointerId) return
    live.current.drag = null
    // A fling stays within a few turns per second.
    live.current.speed = Math.max(-1440, Math.min(1440, live.current.speed))
    wake()
  }
  const hover = (on: boolean) => (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    live.current.hover = on
    wake()
  }

  const letters = [...text]
  const step = 360 / Math.max(1, letters.length)
  return (
    <div
      className={`relative grid shrink-0 place-items-center text-fg select-none ${className}`}
      style={{ width: size, height: size }}
      onPointerEnter={hover(true)}
      onPointerLeave={hover(false)}
    >
      <span className="sr-only">{text}</span>
      <div
        ref={ring}
        aria-hidden
        onPointerDown={grab}
        onPointerMove={turn}
        onPointerUp={release}
        onPointerCancel={release}
        className={`absolute inset-0 rounded-full will-change-transform ${draggable ? 'cursor-grab touch-none active:cursor-grabbing' : ''}`}
      >
        {letters.map((ch, i) => (
          <span
            key={i}
            className="absolute top-0 left-1/2 text-sm leading-none font-semibold tracking-wide uppercase"
            style={{ height: size / 2, transformOrigin: '50% 100%', transform: `translateX(-50%) rotate(${(step * i).toFixed(3)}deg)` }}
          >
            {ch}
          </span>
        ))}
      </div>
      <div className="relative">
        {children === undefined ? (
          // Default centre: an arrow that says "scroll on". Pass children={null} for none.
          <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-fg">
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 4v16M6 14l6 6 6-6" />
            </svg>
          </span>
        ) : (
          children
        )}
      </div>
    </div>
  )
}
