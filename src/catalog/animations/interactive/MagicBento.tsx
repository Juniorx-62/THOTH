import { useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface MagicBentoProps {
  /** Radius of the glow that follows the pointer, in px. */
  glow?: number
  /** Brightness of the glow on the borders, 0 to 1. */
  strength?: number
  className?: string
}

const BARS = [38, 52, 44, 66, 58, 74, 62, 84, 70, 92, 78, 100]
const STOCK = [
  { name: 'Pão francês', pct: 82, low: false },
  { name: 'Café em grãos', pct: 14, low: true },
]
const TEAM = ['/fotos/pessoas/ana.webp', '/fotos/pessoas/rafael.webp', '/fotos/pessoas/beatriz.webp', '/fotos/pessoas/diego.webp']

/**
 * A bento grid whose tiles light up their borders where the pointer is, with
 * a soft spotlight inside the tile it is over. The tiles hold real content (a
 * sales figure with a bar chart, stock levels, the team online, a scheduled
 * report). Each tile keeps the pointer's position in two CSS variables; a
 * masked ring shows the glow on the border only. Decoration over plain
 * content: without a mouse, or with reduced motion, the tiles keep their
 * ordinary borders.
 */
export function MagicBento({
  glow = 240,
  strength = 0.8,
  className = '',
}: MagicBentoProps) {
  const reduce = useReducedMotionConfig() ?? false
  const grid = useRef<HTMLDivElement>(null)
  const move = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse' || !grid.current) return
    grid.current.querySelectorAll<HTMLElement>('[data-tile]').forEach((t) => {
      const r = t.getBoundingClientRect()
      const k = r.width / (t.offsetWidth || r.width)
      t.style.setProperty('--mx', `${(e.clientX - r.left) / k}px`)
      t.style.setProperty('--my', `${(e.clientY - r.top) / k}px`)
    })
  }
  const glowLayers = reduce ? null : (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: `radial-gradient(${glow}px circle at var(--mx) var(--my), color-mix(in oklab, var(--color-primary) ${Math.round(strength * 18)}%, transparent), transparent 70%)` }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-2xl p-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(${glow}px circle at var(--mx) var(--my), color-mix(in oklab, var(--color-primary) ${Math.round(strength * 100)}%, transparent), transparent 70%)`,
          mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
          WebkitMask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
        }}
      />
    </>
  )
  const tile = 'group relative flex min-h-24 flex-col justify-between gap-2 overflow-hidden rounded-2xl border border-border bg-surface-elevated p-3.5'
  const vars = { '--mx': '-999px', '--my': '-999px' } as React.CSSProperties
  return (
    <div ref={grid} onPointerMove={move} className={`@container h-80 w-[min(640px,100%)] max-w-full rounded-2xl border border-border bg-surface p-3 ${className}`}>
      <div className="grid size-full min-h-0 grid-cols-2 grid-rows-[1fr_1fr_1fr] gap-3 @lg:grid-cols-4 @lg:grid-rows-2">
        <div data-tile className={`${tile} col-span-2 row-span-2 @lg:row-span-2`} style={vars}>
          {glowLayers}
          <div className="relative flex items-start justify-between">
            <div>
              <h3 className="text-xs font-medium text-fg-muted">Vendas de hoje</h3>
              <p className="mt-1 text-3xl leading-none font-semibold tracking-tight text-fg tabular-nums">R$ 12.480</p>
            </div>
            <span className="rounded-full bg-success/15 px-2 py-0.5 text-2xs font-semibold text-success">+18%</span>
          </div>
          <div className="relative flex h-16 items-end gap-1.5">
            {BARS.map((h, i) => (
              <span key={i} className="flex-1 rounded-sm bg-linear-to-t from-primary/30 to-primary/80" style={{ height: `${h}%` }} />
            ))}
          </div>
          <p className="relative text-2xs text-fg-subtle">184 pedidos desde as 6h</p>
        </div>
        <div data-tile className={tile} style={vars}>
          {glowLayers}
          <h3 className="relative text-xs font-medium text-fg-muted">Equipe online</h3>
          <div className="relative flex items-center justify-between">
            <span className="flex -space-x-2">
              {TEAM.map((src) => (
                <img key={src} src={src} alt="" draggable={false} className="size-7 rounded-full object-cover ring-2 ring-surface-elevated" />
              ))}
            </span>
            <span className="text-lg font-semibold text-fg tabular-nums">12</span>
          </div>
        </div>
        <div data-tile className={tile} style={vars}>
          {glowLayers}
          <h3 className="relative text-xs font-medium text-fg-muted">Estoque</h3>
          <ul className="relative m-0 flex list-none flex-col gap-1.5 p-0">
            {STOCK.map((s) => (
              <li key={s.name} className="flex flex-col gap-0.5">
                <span className="flex justify-between text-2xs text-fg-subtle">
                  {s.name}
                  <span className={s.low ? 'text-warning' : ''}>{s.pct}%</span>
                </span>
                <span className="h-1 rounded-full bg-muted">
                  <span className={`block h-full rounded-full ${s.low ? 'bg-warning' : 'bg-primary'}`} style={{ width: `${s.pct}%` }} />
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div data-tile className={`${tile} col-span-2`} style={vars}>
          {glowLayers}
          <div className="relative flex items-start justify-between">
            <div>
              <h3 className="text-xs font-medium text-fg-muted">Relatório semanal</h3>
              <p className="mt-1 text-sm font-semibold text-fg">Enviado toda segunda, às 8h</p>
            </div>
            <span className="rounded-full border border-border-strong px-2 py-0.5 text-2xs text-fg-muted">Agendado</span>
          </div>
          <svg viewBox="0 0 200 28" className="relative h-7 w-full text-primary" fill="none" aria-hidden>
            <path d="M0 22 L25 16 L50 19 L75 9 L100 13 L125 6 L150 10 L175 3 L200 7" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  )
}
