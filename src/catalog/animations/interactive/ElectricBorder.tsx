import { useEffect, useId, useRef, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface ElectricBorderProps {
  /** How far the border sparks out of line, in px. */
  chaos?: number
  /** Speed of the crackle. */
  speed?: number
  /** Content inside the border. */
  children?: ReactNode
  /** Holds the crackle. */
  paused?: boolean
  className?: string
}

/**
 * A border that crackles like electricity: an outline drawn twice (a sharp
 * line and a soft glow) and bent by an SVG turbulence filter whose seed moves
 * over time. Only the outline is filtered, so the content stays crisp and
 * readable. The colour is the theme's primary. The crackle rests off screen;
 * with reduced motion the border stays still.
 */
export function ElectricBorder({
  chaos = 6,
  speed = 1,
  children,
  paused = false,
  className = '',
}: ElectricBorderProps) {
  const reduce = useReducedMotionConfig() ?? false
  const id = `spark-${useId().replace(/[^\w-]/g, '')}`
  const noise = useRef<SVGFETurbulenceElement>(null)

  useEffect(() => {
    if (paused || reduce) return
    let frame = 0
    let last = 0
    let seed = 0
    const tick = (now: number) => {
      if (now - last > 1000 / (20 * speed)) {
        last = now
        seed = (seed + 1) % 1000
        noise.current?.setAttribute('seed', String(seed))
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [paused, reduce, speed])

  return (
    <div className={`relative rounded-2xl ${className}`}>
      <svg aria-hidden className="absolute size-0">
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence ref={noise} type="turbulence" baseFrequency="0.03" numOctaves="3" seed="0" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale={chaos * 2} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-primary-emphasis" style={{ filter: `url(#${id})` }} />
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-primary opacity-60 blur-md" />
      <div className="relative">{children}</div>
    </div>
  )
}
