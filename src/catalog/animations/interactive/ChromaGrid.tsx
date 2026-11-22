import { useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface ChromaGridProps {
  /** Radius of the coloured spot around the pointer, in px. */
  radius?: number
  /** Cards to show (up to six). */
  count?: number
  className?: string
}

const CARDS = [
  { name: 'Marina Duarte', role: 'Design de produto', photo: '/fotos/pessoas/marina.webp', tone: 'var(--color-chart-1)' },
  { name: 'Bruno Ferraz', role: 'Engenharia', photo: '/fotos/pessoas/bruno.webp', tone: 'var(--color-chart-2)' },
  { name: 'Larissa Moreira', role: 'Pesquisa', photo: '/fotos/pessoas/larissa.webp', tone: 'var(--color-chart-3)' },
  { name: 'Thiago Rangel', role: 'Dados', photo: '/fotos/pessoas/thiago.webp', tone: 'var(--color-chart-4)' },
  { name: 'Elisa Prado', role: 'Conteúdo', photo: '/fotos/pessoas/elisa.webp', tone: 'var(--color-chart-5)' },
  { name: 'Rafael Nogueira', role: 'Suporte', photo: '/fotos/pessoas/rafael.webp', tone: 'var(--color-chart-1)' },
]

/**
 * A grid of cards drained of colour except in a soft spot that follows the
 * pointer, so the colours bloom where you look. Each card carries its own
 * accent; a grayscale layer sits over the grid and a radial mask cuts the
 * spot out of it. The cards are plain content, so this is decoration only:
 * without a mouse, or with reduced motion, every card shows in full colour.
 */
export function ChromaGrid({
  radius = 160,
  count = 6,
  className = '',
}: ChromaGridProps) {
  const reduce = useReducedMotionConfig() ?? false
  const box = useRef<HTMLDivElement>(null)
  const move = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse' || !box.current) return
    const r = box.current.getBoundingClientRect()
    box.current.style.setProperty('--x', `${e.clientX - r.left}px`)
    box.current.style.setProperty('--y', `${e.clientY - r.top}px`)
    box.current.dataset.active = ''
  }
  return (
    <div
      ref={box}
      onPointerMove={move}
      onPointerLeave={() => box.current && delete box.current.dataset.active}
      className={`group @container relative w-[min(560px,100%)] max-w-full overflow-hidden rounded-2xl border border-border bg-surface p-3 ${className}`}
      style={{ '--r': `${radius}px` } as React.CSSProperties}
    >
      <ul className="grid grid-cols-2 gap-3 @md:grid-cols-3">
        {CARDS.slice(0, Math.max(1, Math.min(6, count))).map((c) => (
          <li
            key={c.name}
            className="rounded-xl border bg-surface-elevated p-3"
            style={{ borderColor: c.tone, backgroundImage: `linear-gradient(160deg, color-mix(in oklab, ${c.tone} 35%, transparent), transparent 60%)` }}
          >
            <img src={c.photo} alt="" draggable={false} className="mb-4 block size-12 rounded-full object-cover" style={{ boxShadow: `0 0 0 2px ${c.tone}` }} />
            <p className="text-sm font-semibold text-fg">{c.name}</p>
            <p className="text-xs text-fg-muted">{c.role}</p>
          </li>
        ))}
      </ul>
      {/* The grayscale veil, with a hole under the pointer. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 backdrop-grayscale transition-opacity duration-300 group-data-[active]:opacity-100"
        style={{
          maskImage: 'radial-gradient(circle var(--r) at var(--x, -999px) var(--y, -999px), transparent 0, transparent 20%, #000 75%)',
          WebkitMaskImage: 'radial-gradient(circle var(--r) at var(--x, -999px) var(--y, -999px), transparent 0, transparent 20%, #000 75%)',
          display: reduce ? 'none' : undefined,
        }}
      />
    </div>
  )
}
