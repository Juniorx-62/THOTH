import { useEffect, useRef, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface LogoLoopProps {
  /** Brand names shown with a small geometric mark. */
  logos?: string[]
  /** Seconds for one full pass. */
  duration?: number
  direction?: 'left' | 'right'
  /** Slows the loop while the mouse is over it. */
  slowOnHover?: boolean
  /** Holds the loop. */
  paused?: boolean
  className?: string
}

const MARKS: ReactNode[] = [
  <circle key="c" cx="12" cy="12" r="9" />,
  <path key="t" d="M12 3 22 20H2z" />,
  <rect key="s" x="4" y="4" width="16" height="16" rx="3" />,
  <path key="d" d="M12 2 22 12 12 22 2 12z" />,
  <path key="h" d="M12 2 21 7v10l-9 5-9-5V7z" />,
]

/**
 * A strip of logos that slides without end, with soft fades at both edges.
 * The row is drawn twice and slid by exactly half its width with the Web
 * Animations API, so the loop has no seam; the copy is hidden from screen
 * readers, which get the list once. Slows under the mouse; with reduced
 * motion the strip stands still.
 */
export function LogoLoop({
  logos = ['Nimbus', 'Aurora', 'Vértice', 'Prisma', 'Orbital', 'Lumen'],
  duration = 24,
  direction = 'left',
  slowOnHover = true,
  paused = false,
  className = '',
}: LogoLoopProps) {
  const reduce = useReducedMotionConfig() ?? false
  const track = useRef<HTMLDivElement>(null)
  const anim = useRef<Animation | null>(null)

  useEffect(() => {
    const el = track.current
    if (!el || reduce) return
    const a = el.animate(
      { transform: direction === 'left' ? ['translateX(0)', 'translateX(-50%)'] : ['translateX(-50%)', 'translateX(0)'] },
      { duration: duration * 1000, iterations: Infinity, easing: 'linear' },
    )
    anim.current = a
    if (paused) a.pause()
    return () => {
      a.cancel()
      anim.current = null
    }
  }, [duration, direction, paused, reduce])

  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-10 pr-10">
      {logos.map((name, i) => (
        <li key={name} className="flex items-center gap-2 text-fg-muted">
          <svg viewBox="0 0 24 24" aria-hidden className="size-6 fill-current">
            {MARKS[i % MARKS.length]}
          </svg>
          <span className="text-md font-semibold whitespace-nowrap">{name}</span>
        </li>
      ))}
    </ul>
  )

  return (
    <div
      role="group"
      aria-label="Empresas que usam"
      onPointerEnter={() => slowOnHover && anim.current?.updatePlaybackRate(0.25)}
      onPointerLeave={() => anim.current?.updatePlaybackRate(1)}
      className={`w-[min(560px,100%)] max-w-full overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,#000_15%,#000_85%,transparent)] ${className}`}
    >
      <div ref={track} className="flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
