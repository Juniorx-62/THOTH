import { useId, useRef, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface DecayCardProps {
  /** How far the picture breaks apart near the pointer, in px. */
  strength?: number
  /** What the card says. */
  children?: ReactNode
  className?: string
}

/**
 * A card whose picture crumbles toward the pointer: an SVG noise map displaces
 * the picture, and the displacement grows with how close the pointer is, then
 * eases back to zero when it leaves. Only the picture is filtered; the text
 * stays crisp and the card is plain content. With reduced motion, or without
 * a mouse, the picture stays whole.
 */
export function DecayCard({
  strength = 40,
  children = (
    <>
      <p className="text-md font-semibold text-fg">Terra e tinta</p>
      <p className="mt-1 text-sm text-fg-muted">Chegue perto para desfazer a imagem.</p>
    </>
  ),
  className = '',
}: DecayCardProps) {
  const reduce = useReducedMotionConfig() ?? false
  const id = useId().replace(/:/g, '')
  const map = useRef<SVGFEDisplacementMapElement>(null)
  const live = useRef({ goal: 0, now: 0, frame: 0 })

  const run = () => {
    const s = live.current
    s.now += (s.goal - s.now) * 0.12
    map.current?.setAttribute('scale', String(s.now * strength))
    s.frame = Math.abs(s.goal - s.now) > 0.01 ? requestAnimationFrame(run) : 0
  }
  const aim = (goal: number) => {
    if (reduce) return
    live.current.goal = goal
    if (!live.current.frame) live.current.frame = requestAnimationFrame(run)
  }

  return (
    <div
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        const d = Math.hypot((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5)
        aim(Math.max(0, 1 - d * 1.6))
      }}
      onPointerLeave={() => aim(0)}
      className={`w-[min(300px,100%)] max-w-full overflow-hidden rounded-2xl border border-border-strong bg-surface-elevated ${className}`}
    >
      <svg aria-hidden className="absolute size-0">
        <filter id={`decay-${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02 0.05" numOctaves="3" seed="4" result="noise" />
          <feDisplacementMap ref={map} in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div
        aria-hidden
        className="h-40"
        style={{
          filter: `url(#decay-${id})`,
          background: 'radial-gradient(circle at 30% 30%, var(--color-chart-3), transparent 45%), radial-gradient(circle at 75% 65%, var(--color-chart-1), transparent 50%), linear-gradient(135deg, var(--color-chart-4), var(--color-chart-2))',
        }}
      />
      <div className="p-4">{children}</div>
    </div>
  )
}
