import { useEffect, useRef } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import { Bread01Icon, Building03Icon, Coffee02Icon, Dumbbell01Icon, FlowerIcon, GlassesIcon, StethoscopeIcon, TruckIcon } from '@hugeicons/core-free-icons'
import { useReducedMotionConfig } from 'motion/react'

export interface Logo {
  name: string
  icon: IconSvgElement
}

export interface LogoLoopProps {
  /** Brands shown as an icon and a name. */
  logos?: Logo[]
  /** Seconds for one full pass. */
  duration?: number
  direction?: 'left' | 'right'
  /** Slows the loop while the mouse is over it. */
  slowOnHover?: boolean
  /** Holds the loop. */
  paused?: boolean
  className?: string
}

const DEFAULT_LOGOS: Logo[] = [
  { name: 'Trigo Bom', icon: Bread01Icon },
  { name: 'Bem Viver', icon: StethoscopeIcon },
  { name: 'Visão Clara', icon: GlassesIcon },
  { name: 'Serra Azul', icon: Coffee02Icon },
  { name: 'Alicerce', icon: Building03Icon },
  { name: 'Ipê Flores', icon: FlowerIcon },
  { name: 'Movimento', icon: Dumbbell01Icon },
  { name: 'Rota Sul', icon: TruckIcon },
]

/**
 * A strip of client logos (an icon and a name each) that slides without end,
 * with soft fades at both edges. The row is drawn twice and slid by exactly
 * half its width with the Web Animations API (transform only), so the loop has
 * no seam; the copy is hidden from screen readers, which get the list once.
 * The loop rests off screen and while paused; it slows under the mouse; with
 * reduced motion the strip stands still.
 */
export function LogoLoop({
  logos = DEFAULT_LOGOS,
  duration = 24,
  direction = 'left',
  slowOnHover = true,
  paused = false,
  className = '',
}: LogoLoopProps) {
  const reduce = useReducedMotionConfig() ?? false
  const root = useRef<HTMLDivElement>(null)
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
    // Off screen the strip is not worth animating.
    const io = new IntersectionObserver(([entry]) => {
      if (paused) return
      if (entry.isIntersecting) a.play()
      else a.pause()
    })
    if (root.current) io.observe(root.current)
    return () => {
      io.disconnect()
      a.cancel()
      anim.current = null
    }
  }, [duration, direction, paused, reduce])

  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="m-0 flex shrink-0 list-none items-center gap-10 p-0 pr-10">
      {logos.map((logo) => (
        <li key={logo.name} className="flex items-center gap-2 text-fg-muted">
          <HugeiconsIcon icon={logo.icon} className="size-6 shrink-0" aria-hidden />
          <span className="text-md font-semibold tracking-tight whitespace-nowrap">{logo.name}</span>
        </li>
      ))}
    </ul>
  )

  return (
    <div
      ref={root}
      role="group"
      aria-label="Empresas que usam"
      onPointerEnter={() => slowOnHover && anim.current?.updatePlaybackRate(0.25)}
      onPointerLeave={() => anim.current?.updatePlaybackRate(1)}
      className={`w-[min(560px,100%)] max-w-full overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,#000_15%,#000_85%,transparent)] ${className}`}
    >
      <div ref={track} className="flex w-max will-change-transform">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
