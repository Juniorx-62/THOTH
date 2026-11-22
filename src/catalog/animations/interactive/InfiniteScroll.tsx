import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface InfiniteScrollProps {
  /** Seconds for the list to travel its own height once. */
  duration?: number
  /** Direction the list travels. */
  direction?: 'up' | 'down'
  /** Slows the list while the mouse is over it. */
  slowOnHover?: boolean
  /** Holds the list. */
  paused?: boolean
  className?: string
}

const ITEMS = ['Café coado às 7h', 'Reunião de alinhamento', 'Revisão do protótipo', 'Almoço com o time', 'Testes de usabilidade', 'Ajustes de copy', 'Entrega ao cliente', 'Retrospectiva da semana']

/**
 * A vertical list that glides forever, with the ends faded out. The list is
 * drawn twice and slid by exactly half its height with the Web Animations
 * API, so the loop has no seam; the copy is hidden from screen readers.
 * Slows under the mouse; with reduced motion the list stands still and can
 * be read as an ordinary list.
 */
export function InfiniteScroll({
  duration = 22,
  direction = 'up',
  slowOnHover = true,
  paused = false,
  className = '',
}: InfiniteScrollProps) {
  const reduce = useReducedMotionConfig() ?? false
  const root = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const anim = useRef<Animation | null>(null)

  useEffect(() => {
    const el = track.current
    if (!el || reduce) return
    const a = el.animate(
      { transform: direction === 'up' ? ['translateY(0)', 'translateY(-50%)'] : ['translateY(-50%)', 'translateY(0)'] },
      { duration: duration * 1000, iterations: Infinity, easing: 'linear' },
    )
    anim.current = a
    if (paused) a.pause()
    // Off screen the list is not worth animating.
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

  const list = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="m-0 flex list-none flex-col gap-2 p-0 pb-2">
      {ITEMS.map((t, i) => (
        <li key={t} className="flex items-center gap-3 rounded-xl border border-border bg-surface-elevated px-4 py-3 text-sm text-fg">
          <span className="grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold text-primary-fg" style={{ background: `var(--color-chart-${(i % 5) + 1})` }}>
            {i + 1}
          </span>
          {t}
        </li>
      ))}
    </ul>
  )

  return (
    <div
      ref={root}
      role="group"
      aria-label="Agenda da semana"
      onPointerEnter={() => slowOnHover && anim.current?.updatePlaybackRate(0.25)}
      onPointerLeave={() => anim.current?.updatePlaybackRate(1)}
      className={`h-72 w-[min(340px,100%)] max-w-full overflow-hidden rounded-2xl border border-border bg-surface p-3 [mask-image:linear-gradient(to_bottom,transparent,#000_12%,#000_88%,transparent)] ${className}`}
    >
      <div ref={track} className="will-change-transform">
        {list(false)}
        {list(true)}
      </div>
    </div>
  )
}
