import { useEffect, useId, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface CurvedTextProps {
  /** The phrase repeated along the curve. */
  text?: string
  /** Shape of the path. */
  shape?: 'wave' | 'arc' | 'line'
  /** Travel speed, in px per second. */
  speed?: number
  direction?: 'left' | 'right'
  /** Slows down under the mouse (0 stops, 1 keeps the pace). */
  hoverSpeed?: number
  /** Holds the loop. */
  paused?: boolean
  className?: string
}

const PATHS = {
  wave: 'M0 110 C 150 20, 300 20, 450 110 S 750 200, 900 110 S 1200 20, 1350 110',
  arc: 'M0 40 Q 675 260 1350 40',
  line: 'M0 110 L 1350 110',
}

/**
 * A phrase that runs without end along an SVG curve, its letters bending
 * with it (textPath, so every glyph keeps its own width). The text is the
 * phrase repeated; a frame loop moves the start offset and wraps by one
 * phrase length, so the loop has no seam. It slows under the mouse, rests off
 * screen, while paused and with reduced motion. Screen readers get the phrase
 * once. For photos or cards along a curve, see the path marquee instead.
 */
export function CurvedText({
  text = 'Feito no Brasil ✦ ',
  shape = 'wave',
  speed = 60,
  direction = 'left',
  hoverSpeed = 0.3,
  paused = false,
  className = '',
}: CurvedTextProps) {
  const reduce = useReducedMotionConfig() ?? false
  const id = `curve-${useId().replace(/[^\w-]/g, '')}`
  const path = useRef<SVGTextPathElement>(null)
  const measure = useRef<SVGTSpanElement>(null)
  const settings = useRef({ speed, direction, hoverSpeed, paused, reduce, hovered: false })
  settings.current = { ...settings.current, speed, direction, hoverSpeed, paused, reduce }

  useEffect(() => {
    const tp = path.current
    if (!tp) return
    let frame = 0
    let last = 0
    let offset = 0
    let pace = 1
    let visible = true
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      const s = settings.current
      const unit = measure.current?.getComputedTextLength() || 300
      pace += ((s.hovered ? s.hoverSpeed : 1) - pace) * (1 - Math.exp(-dt * 4))
      offset += s.speed * pace * dt * (s.direction === 'left' ? -1 : 1)
      offset = ((offset % unit) - unit) % unit
      tp.setAttribute('startOffset', offset.toFixed(1))
      frame = !s.paused && !s.reduce && visible && !document.hidden ? requestAnimationFrame(tick) : 0
      if (!frame) last = 0
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    wake()
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) wake()
    })
    io.observe(tp.ownerSVGElement ?? tp)
    const onVisibility = () => !document.hidden && wake()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [paused, reduce])

  return (
    <div
      className={`w-[min(680px,100%)] max-w-full ${className}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && (settings.current.hovered = true)}
      onPointerLeave={() => (settings.current.hovered = false)}
    >
      <span className="sr-only">{text}</span>
      <svg viewBox="0 0 1350 220" aria-hidden className="block h-auto w-full overflow-visible">
        <defs>
          <path id={id} d={PATHS[shape]} />
        </defs>
        <text className="fill-fg text-4xl font-semibold tracking-tight uppercase">
          <textPath ref={path} href={`#${id}`} startOffset="0">
            <tspan ref={measure}>{text}</tspan>
            {text.repeat(8)}
          </textPath>
        </text>
      </svg>
    </div>
  )
}
