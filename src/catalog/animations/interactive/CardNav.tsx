import { useId, useState } from 'react'
import { motion, useReducedMotionConfig } from 'motion/react'

export interface CardNavProps {
  /** Seconds each card takes to arrive, one after the other. */
  stagger?: number
  className?: string
}

const GROUPS = [
  { title: 'Produtos', tone: 1, photo: '/fotos/premium/costa-turquesa.webp', links: ['Painel', 'Relatórios', 'Integrações'] },
  { title: 'Empresa', tone: 2, photo: '/fotos/premium/cidade-neon.webp', links: ['Sobre', 'Carreiras', 'Imprensa'] },
  { title: 'Ajuda', tone: 3, photo: '/fotos/premium/lago-alpino.webp', links: ['Guias', 'Contato', 'Status'] },
]

const BAR = 56
const OPEN = 268

/**
 * A navigation bar that unfolds into a drawer of cards, each with a photo, a
 * title and its links. The surface is a fixed-size box revealed with
 * clip-path (never by animating its height), so opening moves nothing on the
 * page: the drawer drops over what is below it, one card after another
 * (opacity and transform). The button toggles aria-expanded and the hidden
 * links leave the tab order while closed (inert). The whole piece sits in a
 * fixed-size area, centred, so nothing jumps when it opens. With reduced
 * motion the drawer switches with no travel.
 */
export function CardNav({
  stagger = 0.08,
  className = '',
}: CardNavProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className={`relative h-80 w-[min(580px,100%)] max-w-full rounded-2xl border border-border bg-surface ${className}`}>
      <nav aria-label="Principal" className="absolute inset-x-3 top-1/2 z-10 -translate-y-1/2" style={{ height: OPEN }}>
        <motion.div
          initial={false}
          animate={{ clipPath: open ? 'inset(0px 0px 0px 0px round 20px)' : `inset(0px 0px ${OPEN - BAR}px 0px round 20px)` }}
          transition={{ duration: reduce ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-x-0 top-0 bg-surface-elevated shadow-xl"
          style={{ height: OPEN, borderRadius: 20 }}
        >
          <div className="flex items-center justify-between px-4" style={{ height: BAR }}>
            <span className="flex items-center gap-2 text-md font-semibold tracking-tight text-fg">
              <span aria-hidden className="size-5 rounded-md bg-primary" />
              Aurora
            </span>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={id}
              onClick={() => setOpen((o) => !o)}
              className="h-control-md rounded-full bg-primary px-4 text-sm font-medium text-primary-fg"
            >
              {open ? 'Fechar' : 'Explorar'}
            </button>
          </div>
          <div id={id} inert={!open} className="grid grid-cols-3 gap-2 p-2 pt-0">
            {GROUPS.map((g, i) => (
              <motion.div
                key={g.title}
                initial={false}
                animate={open ? { y: 0, opacity: 1 } : { y: 18, opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.4, delay: open && !reduce ? 0.14 + i * stagger : 0, ease: [0.16, 1, 0.3, 1] }}
                className="flex min-w-0 flex-col gap-2 rounded-xl p-2"
                style={{ background: `color-mix(in oklab, var(--color-chart-${g.tone}) 22%, var(--color-surface))` }}
              >
                <img src={g.photo} alt="" draggable={false} className="h-[72px] w-full rounded-lg object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
                <h3 className="px-1 text-sm font-semibold text-fg">{g.title}</h3>
                <ul className="m-0 list-none p-0 px-1">
                  {g.links.map((l) => (
                    <li key={l}>
                      <a href="#" onClick={(e) => e.preventDefault()} className="flex items-center justify-between gap-1 truncate py-0.5 text-xs text-fg-muted hover:text-fg">
                        {l}
                        <span aria-hidden>↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </motion.div>
        {/* The outline is its own layer, as tall as what shows: drawn on the clipped surface, the clip cut its bottom edge and corners away. */}
        <motion.span
          aria-hidden
          initial={false}
          animate={{ height: open ? OPEN : BAR }}
          transition={{ duration: reduce ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-x-0 top-0 rounded-[20px] border border-border-strong"
        />
      </nav>
    </div>
  )
}
