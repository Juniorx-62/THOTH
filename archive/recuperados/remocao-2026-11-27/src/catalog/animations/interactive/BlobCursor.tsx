import { useEffect, useId, useRef, type PointerEvent, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface BlobCursorProps {
  /** Number of blobs in the trail. */
  blobs?: number
  /** Size of the lead blob, in px. */
  size?: number
  /** How quickly the trail catches up, 0 to 1. */
  follow?: number
  /** Content under the blobs. */
  children?: ReactNode
  className?: string
}

/**
 * Soft blobs that follow the pointer over an area and melt into each other
 * (an SVG "goo" filter: blur plus a sharp alpha threshold). Each blob eases
 * toward the one ahead, so the trail stretches when the mouse moves fast. The
 * blobs ignore the pointer and are hidden from screen readers; on touch and
 * with reduced motion they do not appear.
 */
export function BlobCursor({
  blobs = 3,
  size = 56,
  follow = 0.22,
  children,
  className = '',
}: BlobCursorProps) {
  const reduce = useReducedMotionConfig() ?? false
  const id = `goo-${useId().replace(/[^\w-]/g, '')}`
  const layer = useRef<HTMLDivElement>(null)
  const target = useRef<null | { x: number; y: number }>(null)

  useEffect(() => {
    if (reduce) return
    const pos = Array.from({ length: blobs }, () => ({ x: -200, y: -200 }))
    let frame = 0
    const tick = () => {
      const kids = layer.current?.children
      const t = target.current
      if (kids && t) {
        pos.forEach((p, i) => {
          const lead = i === 0 ? t : pos[i - 1]
          const k = i === 0 ? follow * 2 : follow
          p.x += (lead.x - p.x) * Math.min(1, k)
          p.y += (lead.y - p.y) * Math.min(1, k)
          const el = kids[i] as HTMLElement | undefined
          if (el) el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -50%)`
        })
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [blobs, follow, reduce])

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const k = r.width / (e.currentTarget.offsetWidth || r.width)
    target.current = { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
    if (layer.current) layer.current.style.opacity = '1'
  }

  return (
    <div
      onPointerMove={move}
      onPointerLeave={() => layer.current && (layer.current.style.opacity = '0')}
      className={`relative grid h-64 w-[min(560px,100%)] max-w-full place-items-center overflow-hidden rounded-2xl border border-border bg-surface ${className}`}
    >
      <svg aria-hidden className="absolute size-0">
        <filter id={id}>
          <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
          <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
        </filter>
      </svg>
      {children ?? <p className="text-center text-2xl font-semibold tracking-tight text-fg select-none">Passe o mouse por aqui</p>}
      {!reduce && (
        <div ref={layer} aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300" style={{ filter: `url(#${id})` }}>
          {Array.from({ length: blobs }, (_, i) => (
            <span
              key={i}
              className="absolute top-0 left-0 rounded-full bg-primary will-change-transform"
              style={{ width: size * (1 - i * 0.18), height: size * (1 - i * 0.18) }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
