import { useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface MagicBentoProps {
  /** Radius of the glow that follows the pointer, in px. */
  glow?: number
  /** Brightness of the glow on the borders, 0 to 1. */
  strength?: number
  className?: string
}

const TILES = [
  { title: 'Painel ao vivo', text: 'Veja pedidos e entregas chegando em tempo real.', span: '@md:col-span-2 @md:row-span-2' },
  { title: 'Equipe', text: '12 pessoas online.', span: '' },
  { title: 'Alertas', text: '3 pedem atenção.', span: '' },
  { title: 'Relatórios', text: 'Enviados toda segunda às 8h.', span: '@md:col-span-2' },
]

/**
 * A bento grid whose tiles light up their borders where the pointer is, with
 * a soft spotlight inside the tile it is over. Each tile keeps the pointer's
 * position in two CSS variables; a masked ring shows the glow on the border
 * only. Decoration over plain content: without a mouse, or with reduced
 * motion, the tiles keep their ordinary borders.
 */
export function MagicBento({
  glow = 220,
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
  return (
    <div
      ref={grid}
      onPointerMove={move}
      className={`@container w-[min(560px,100%)] max-w-full rounded-2xl border border-border bg-surface p-3 ${className}`}
    >
      <div className="grid grid-cols-2 gap-3 @md:grid-cols-4">
        {TILES.map((t) => (
          <div
            key={t.title}
            data-tile
            className={`group relative min-h-24 overflow-hidden rounded-xl border border-border bg-surface-elevated p-4 ${t.span}`}
            style={{ '--mx': '-999px', '--my': '-999px' } as React.CSSProperties}
          >
            {!reduce && (
              <>
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{ background: `radial-gradient(${glow}px circle at var(--mx) var(--my), color-mix(in oklab, var(--color-primary) ${Math.round(strength * 18)}%, transparent), transparent 70%)` }}
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-xl p-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{
                    background: `radial-gradient(${glow}px circle at var(--mx) var(--my), color-mix(in oklab, var(--color-primary) ${Math.round(strength * 100)}%, transparent), transparent 70%)`,
                    mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
                    WebkitMask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
                  }}
                />
              </>
            )}
            <h3 className="relative text-sm font-semibold text-fg">{t.title}</h3>
            <p className="relative mt-1 text-xs text-fg-muted">{t.text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
