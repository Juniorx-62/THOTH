import { useId, useState } from 'react'
import { motion, useReducedMotionConfig } from 'motion/react'

export interface CardNavProps {
  /** Seconds each card takes to arrive, one after the other. */
  stagger?: number
  className?: string
}

const GROUPS = [
  { title: 'Produtos', tone: 1, links: ['Painel', 'Relatórios', 'Integrações'] },
  { title: 'Empresa', tone: 2, links: ['Sobre', 'Carreiras', 'Imprensa'] },
  { title: 'Ajuda', tone: 3, links: ['Guias', 'Contato', 'Status'] },
]

const BAR = 56
const OPEN = 216

/**
 * A navigation bar that unfolds into a drawer of cards. The surface is a
 * fixed-size box revealed with clip-path (never by animating its height), so
 * opening moves nothing on the page: the drawer drops over what is below it,
 * one card after another (opacity and transform). The button toggles
 * aria-expanded and the hidden links leave the tab order while closed (inert).
 * With reduced motion the drawer switches with no travel.
 */
export function CardNav({
  stagger = 0.08,
  className = '',
}: CardNavProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <nav aria-label="Principal" className={`relative z-10 w-[min(520px,100%)] max-w-full ${className}`} style={{ height: BAR }}>
      <motion.div
        initial={false}
        animate={{ clipPath: open ? 'inset(0px 0px 0px 0px round 16px)' : `inset(0px 0px ${OPEN - BAR}px 0px round 16px)` }}
        transition={{ duration: reduce ? 0 : 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-x-0 top-0 border border-border-strong bg-surface-elevated shadow-lg"
        style={{ height: OPEN, borderRadius: 16 }}
      >
        <div className="flex items-center justify-between px-4" style={{ height: BAR }}>
          <span className="text-md font-semibold text-fg">Aurora</span>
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
        <div id={id} inert={!open} className="@container grid gap-2 p-2 pt-0 @md:grid-cols-3">
          {GROUPS.map((g, i) => (
            <motion.div
              key={g.title}
              initial={false}
              animate={open ? { y: 0, opacity: 1 } : { y: 16, opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.35, delay: open && !reduce ? 0.12 + i * stagger : 0 }}
              className="rounded-xl p-3"
              style={{ background: `color-mix(in oklab, var(--color-chart-${g.tone}) 30%, var(--color-surface))` }}
            >
              <h3 className="text-sm font-semibold text-fg">{g.title}</h3>
              <ul className="m-0 mt-2 list-none p-0">
                {g.links.map((l) => (
                  <li key={l}>
                    <a href="#" onClick={(e) => e.preventDefault()} className="block py-0.5 text-sm text-fg-muted hover:text-fg">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </nav>
  )
}
