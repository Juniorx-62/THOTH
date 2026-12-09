import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface SpotlightProps {
  /** The cards of the grid. */
  items?: string[]
  /** Diameter of the glow, in px. */
  size?: number
  /** Strength of the glow, in percent of the primary colour. */
  intensity?: number
  /** How long the glow takes to appear and fade, in ms. */
  duration?: number
  className?: string
}

/** How much of the way to the pointer the light travels each frame: lower is smoother and slower. */
const FOLLOW = 0.18

/**
 * A grid of cards lit by one light that follows the pointer over the whole grid: every card shows the part of
 * the light that reaches it, so with the pointer between cards all of them glow, the nearest the most, and the
 * borders catch the light first. Pointer moves only update CSS variables (--x and --y on each card), eased
 * frame by frame, so React does not re-render while the mouse moves. The light fades in and out; with reduced
 * motion it jumps to the pointer and appears at once.
 */
export function Spotlight({
  items = ['Prévias automáticas', 'Funções na nuvem', 'Análises', 'Registro de auditoria'],
  size = 220,
  intensity = 28,
  duration = 300,
  className = '',
}: SpotlightProps) {
  const reduce = useReducedMotionConfig() ?? false
  const grid = useRef<HTMLDivElement>(null)
  const target = useRef<{ x: number; y: number } | null>(null)
  const light = useRef<{ x: number; y: number } | null>(null)
  const frame = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  /** Writes the light's position inside each card (in the card's own pixels, even inside a scaled preview). */
  const paint = (x: number, y: number) => {
    grid.current?.querySelectorAll<HTMLElement>('[data-spotlight-card]').forEach((card) => {
      const r = card.getBoundingClientRect()
      const k = r.width / (card.offsetWidth || r.width) || 1
      card.style.setProperty('--x', `${(x - r.left) / k}px`)
      card.style.setProperty('--y', `${(y - r.top) / k}px`)
    })
  }

  const tick = () => {
    const to = target.current
    const at = light.current
    if (!to || !at) return
    at.x += (to.x - at.x) * FOLLOW
    at.y += (to.y - at.y) * FOLLOW
    paint(at.x, at.y)
    frame.current = Math.abs(to.x - at.x) + Math.abs(to.y - at.y) > 0.5 ? requestAnimationFrame(tick) : 0
  }

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    target.current = { x: e.clientX, y: e.clientY }
    // Entering, or with reduced motion: the light starts where the pointer is.
    if (!light.current || reduce) {
      light.current = { ...target.current }
      paint(e.clientX, e.clientY)
      return
    }
    if (!frame.current) frame.current = requestAnimationFrame(tick)
  }

  const onLeave = () => {
    // The light fades where it is; the next entry starts from the pointer again.
    target.current = null
    light.current = null
    cancelAnimationFrame(frame.current)
    frame.current = 0
  }

  const style = {
    '--size': `${size}px`,
    '--glow': `color-mix(in oklab, var(--color-primary) ${intensity}%, transparent)`,
    '--edge': `color-mix(in oklab, var(--color-primary) ${Math.min(100, intensity * 2.5)}%, transparent)`,
  } as CSSProperties
  const fade = { transitionDuration: `${reduce ? 0 : duration}ms` }

  return (
    // Two columns when there is room (up to 21rem), one column on small phones, so no title is broken in the middle of a word.
    // An invisible 64 px band around the grid (::before) takes the pointer too: the light starts reaching the cards before the pointer is on them.
    <div
      ref={grid}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={style}
      className={`group/spotlight relative grid w-full max-w-[21rem] before:absolute before:-inset-16 before:content-[''] grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] justify-items-center gap-3 ${className}`}
    >
      {items.map((title) => (
        <div key={title} data-spotlight-card className="relative h-24 w-40 max-w-full rounded-xl border border-border-strong bg-surface-elevated p-3">
          {/* The light on the card. */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[11px] opacity-0 transition-opacity ease-out group-hover/spotlight:opacity-100"
            style={{ ...fade, background: 'radial-gradient(var(--size) circle at var(--x, 50%) var(--y, 50%), var(--glow), transparent 70%)' }}
          />
          {/* The same light on the border only (masked to a 1 px ring over the card's own border), brighter: the edges catch it first. */}
          <span
            aria-hidden
            className="pointer-events-none absolute -inset-px rounded-[inherit] border border-transparent opacity-0 transition-opacity ease-out [mask-composite:exclude] [mask:linear-gradient(#000_0_0)_padding-box,linear-gradient(#000_0_0)] group-hover/spotlight:opacity-100"
            style={{ ...fade, background: 'radial-gradient(calc(var(--size) * 1.2) circle at var(--x, 50%) var(--y, 50%), var(--edge), transparent 70%) border-box' }}
          />
          <span className="relative text-sm font-medium wrap-break-word text-fg">{title}</span>
        </div>
      ))}
    </div>
  )
}
