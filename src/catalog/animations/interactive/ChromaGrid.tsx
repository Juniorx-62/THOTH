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
  { name: 'Ana Duarte', role: 'Design de produto', photo: '/fotos/premium/retrato-ana.webp', tone: 'var(--color-chart-1)' },
  { name: 'Caio Ferraz', role: 'Engenharia', photo: '/fotos/premium/retrato-caio.webp', tone: 'var(--color-chart-2)' },
  { name: 'Clara Moreira', role: 'Pesquisa', photo: '/fotos/premium/retrato-clara.webp', tone: 'var(--color-chart-3)' },
  { name: 'Leo Rangel', role: 'Dados', photo: '/fotos/premium/retrato-leo.webp', tone: 'var(--color-chart-4)' },
  { name: 'Bia Prado', role: 'Conteúdo', photo: '/fotos/premium/retrato-bia.webp', tone: 'var(--color-chart-5)' },
  { name: 'Rafael Nogueira', role: 'Suporte', photo: '/fotos/premium/retrato-rafael.webp', tone: 'var(--color-chart-1)' },
]

function Grid({ count }: { count: number }) {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 @md:grid-cols-3">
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
  )
}

/**
 * A grid of cards drained of colour except in a soft spot that follows the
 * pointer, so the colours bloom where you look. The grid is drawn twice: a
 * grayscale copy underneath (a plain, static filter) and the coloured copy on
 * top, revealed by a radial mask whose centre follows the pointer through two
 * CSS variables. There is no backdrop filter, so nothing blurs a moving
 * picture. Only the first copy is read by screen readers. Without a mouse, or
 * with reduced motion, the coloured grid shows alone.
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
    const k = r.width / (box.current.offsetWidth || r.width)
    box.current.style.setProperty('--x', `${(e.clientX - r.left) / k - 12}px`)
    box.current.style.setProperty('--y', `${(e.clientY - r.top) / k - 12}px`)
    box.current.dataset.active = ''
  }
  const mask = 'radial-gradient(circle var(--r) at var(--x, -999px) var(--y, -999px), #000 0, #000 20%, transparent 75%)'
  return (
    <div
      ref={box}
      onPointerMove={move}
      onPointerLeave={() => box.current && delete box.current.dataset.active}
      className={`group @container relative w-[min(560px,100%)] max-w-full overflow-hidden rounded-2xl border border-border bg-surface p-3 ${className}`}
      style={{ '--r': `${radius}px` } as React.CSSProperties}
    >
      {reduce ? (
        <Grid count={count} />
      ) : (
        <>
          <div className="grayscale pointer-coarse:grayscale-0">
            <Grid count={count} />
          </div>
          <div aria-hidden inert className="pointer-events-none absolute inset-3 opacity-0 transition-opacity duration-300 group-data-[active]:opacity-100" style={{ maskImage: mask, WebkitMaskImage: mask }}>
            <Grid count={count} />
          </div>
        </>
      )}
    </div>
  )
}
