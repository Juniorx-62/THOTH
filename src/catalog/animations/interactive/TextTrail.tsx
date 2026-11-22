import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface TextTrailProps {
  /** The text (or emoji) the trail is made of: one copy per letter in chain mode. */
  text?: string
  /** Chain: the letters follow each other like a snake. Stamp: copies left along the path. */
  mode?: 'chain' | 'stamp'
  /** Distance between copies, in px. */
  spacing?: number
  /** Content under the trail (a title, a call to action). */
  children?: ReactNode
  className?: string
}

/**
 * Text that follows the pointer over an area. In chain mode each letter of
 * the word trails the one before it; in stamp mode copies of the word are
 * left along the path and shrink away. Writes transforms straight to the
 * DOM, never a React render per frame. The trail is decoration (hidden from
 * screen readers); with reduced motion, or on touch, it does not appear.
 */
export function TextTrail({
  text = 'olá',
  mode = 'chain',
  spacing = 26,
  children,
  className = '',
}: TextTrailProps) {
  const reduce = useReducedMotionConfig() ?? false
  const area = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const live = useRef({ target: null as null | { x: number; y: number }, last: null as null | { x: number; y: number }, frame: 0 })
  const letters = mode === 'chain' ? [...text] : []

  // Chain mode: each letter eases toward the one ahead of it.
  useEffect(() => {
    if (mode !== 'chain' || reduce) return
    const s = live.current
    const pos = letters.map(() => ({ x: -100, y: -100 }))
    const tick = () => {
      const kids = layer.current?.children
      if (kids && s.target) {
        pos.forEach((p, i) => {
          const lead = i === 0 ? s.target! : pos[i - 1]
          const dx = lead.x - p.x
          const dy = lead.y - p.y
          const d = Math.hypot(dx, dy)
          const gap = i === 0 ? 0 : spacing
          if (d > gap) {
            p.x += (dx / d) * (d - gap) * 0.35
            p.y += (dy / d) * (d - gap) * 0.35
          }
          const el = kids[i] as HTMLElement | undefined
          if (el) el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -50%)`
        })
      }
      s.frame = requestAnimationFrame(tick)
    }
    s.frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(s.frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, reduce, spacing, text])

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const k = r.width / (e.currentTarget.offsetWidth || r.width)
    const p = { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
    const s = live.current
    if (layer.current) layer.current.style.opacity = '1'
    s.target = p
    if (mode !== 'stamp' || !layer.current) return
    if (s.last && Math.hypot(p.x - s.last.x, p.y - s.last.y) < spacing * 2) return
    s.last = p
    const stamp = document.createElement('span')
    stamp.textContent = text
    stamp.className = 'absolute top-0 left-0 text-xl font-semibold text-primary-emphasis whitespace-nowrap'
    stamp.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`
    layer.current.appendChild(stamp)
    stamp
      .animate([{ scale: 0.6, opacity: 0 }, { scale: 1.1, opacity: 1, offset: 0.2 }, { scale: 0.4, opacity: 0 }], { duration: 900, easing: 'ease-out' })
      .finished.then(() => stamp.remove(), () => stamp.remove())
  }

  return (
    <div
      ref={area}
      onPointerMove={move}
      onPointerLeave={() => {
        live.current.target = null
        live.current.last = null
        if (layer.current && mode === 'chain') layer.current.style.opacity = '0'
      }}
      className={`relative grid h-64 w-[min(560px,100%)] max-w-full touch-pan-y place-items-center overflow-hidden rounded-2xl border border-border bg-surface ${className}`}
    >
      {children ?? <p className="text-center text-2xl font-semibold tracking-tight text-fg select-none">Passe o mouse por aqui</p>}
      <div ref={layer} aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200">
        {letters.map((ch, i) => (
          <span key={i} className="absolute top-0 left-0 text-2xl font-semibold text-primary-emphasis will-change-transform">
            {ch}
          </span>
        ))}
      </div>
    </div>
  )
}
