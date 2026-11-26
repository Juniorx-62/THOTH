import { useEffect, useRef, type ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface MeshGradientProps {
  /** Content drawn over the gradient. */
  children?: ReactNode
  /** Set of theme colours the blobs use. */
  palette?: 'brand' | 'warm' | 'cool'
  /** Blobs drift slowly. Always off with "reduce motion". */
  animated?: boolean
  /** Seconds for one drift cycle. */
  speed?: number
  /** How soft the blobs are, in px of blur. */
  blur?: number
  rounded?: 'none' | 'lg' | 'xl' | '3xl'
  /** Height of the frame in px (the width follows the parent). */
  height?: number
  className?: string
}

const colours = {
  brand: ['bg-primary', 'bg-secondary', 'bg-accent'],
  warm: ['bg-accent', 'bg-warning', 'bg-error'],
  cool: ['bg-primary', 'bg-info', 'bg-secondary'],
} as const

const radius = { none: 'rounded-none', lg: 'rounded-lg', xl: 'rounded-xl', '3xl': 'rounded-3xl' }

/** Three soft colour blobs on a flat base. Drawn with CSS only; the drift uses the Web Animations API. */
export function MeshGradient({ children, palette = 'brand', animated = true, speed = 18, blur = 60, rounded = 'xl', height = 240, className }: MeshGradientProps) {
  const blobs = useRef<Array<HTMLSpanElement | null>>([])

  useEffect(() => {
    if (!animated || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const paths = [
      [[0, 0], [18, 10], [-6, 14], [0, 0]],
      [[0, 0], [-16, -8], [10, -14], [0, 0]],
      [[0, 0], [10, 16], [-14, 4], [0, 0]],
    ]
    const running = blobs.current.map((el, i) =>
      el?.animate(
        paths[i]!.map(([x, y]) => ({ transform: `translate(${x}%, ${y}%)` })),
        { duration: speed * 1000 * (1 + i * 0.25), iterations: Infinity, easing: 'ease-in-out' },
      ),
    )
    return () => running.forEach((a) => a?.cancel())
  }, [animated, speed])

  const spots = ['-top-1/4 -left-1/6 size-3/5', 'top-1/4 -right-1/6 size-3/5', '-bottom-1/3 left-1/4 size-2/3']
  return (
    <div className={cx('relative isolate w-full overflow-hidden bg-surface', radius[rounded], className)} style={{ height }}>
      <div aria-hidden className="absolute inset-0 -z-10" style={{ filter: `blur(${blur}px)` }}>
        {colours[palette].map((c, i) => (
          <span
            key={c}
            ref={(el) => {
              blobs.current[i] = el
            }}
            className={cx('absolute rounded-full opacity-70', c, spots[i])}
          />
        ))}
      </div>
      {children && <div className="relative grid size-full place-items-center p-6">{children}</div>}
    </div>
  )
}
