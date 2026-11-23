import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react'

export interface FlowingMenuProps {
  /** Labels of the rows. */
  items?: string[]
  className?: string
}

type Edge = 'top' | 'bottom'

const variants = {
  hidden: (edge: Edge) => ({ y: edge === 'top' ? '-101%' : '101%' }),
  shown: { y: '0%' },
}

const PHOTOS = ['/fotos/premium/lago-dolomitas.webp', '/fotos/premium/cidade-neon.webp', '/fotos/premium/costa-turquesa.webp', '/fotos/premium/aurora-montanhas.webp']
const NOTES = ['24 projetos', 'Quem somos', '12 artigos', 'Vamos conversar']

/**
 * A stack of big links where a coloured strip flows in from the edge the
 * pointer entered (top or bottom), carrying the label repeated like a
 * marquee with a round photo between the words, and flows out through the
 * edge it left by. Each row has its number and a note on the right; the label
 * itself stays a normal link and the strip is decoration, hidden from screen
 * readers. Keyboard focus shows the strip too; with reduced motion it appears
 * without sliding and the marquee stands still.
 */
export function FlowingMenu({
  items = ['Projetos', 'Estúdio', 'Jornal', 'Contato'],
  className = '',
}: FlowingMenuProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [open, setOpen] = useState<number | null>(null)
  const [edge, setEdge] = useState<Edge>('top')
  const edgeOf = (e: React.PointerEvent<HTMLElement>): Edge => {
    const r = e.currentTarget.getBoundingClientRect()
    return e.clientY - r.top < r.height / 2 ? 'top' : 'bottom'
  }
  return (
    <nav aria-label="Menu" className={`h-80 w-[min(560px,100%)] max-w-full overflow-hidden rounded-2xl border border-border bg-surface ${className}`}>
      <ul className="m-0 flex h-full list-none flex-col divide-y divide-border p-0">
        {items.map((label, i) => (
          <li
            key={label}
            className="relative min-h-14 flex-1 overflow-hidden"
            onPointerEnter={(e) => {
              setEdge(edgeOf(e))
              setOpen(i)
            }}
            onPointerLeave={(e) => {
              setEdge(edgeOf(e))
              setOpen((o) => (o === i ? null : o))
            }}
          >
            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              onFocus={() => {
                setEdge('top')
                setOpen(i)
              }}
              onBlur={() => {
                setEdge('bottom')
                setOpen((o) => (o === i ? null : o))
              }}
              className="flex h-full items-center gap-4 px-6 text-fg"
            >
              <span className="w-6 font-mono text-xs text-fg-subtle tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              <span className="text-[34px] leading-none font-semibold tracking-tight">{label}</span>
              <span className="ml-auto hidden text-xs text-fg-subtle @sm:inline sm:inline">{NOTES[i % NOTES.length]}</span>
              <span aria-hidden className="text-lg text-fg-subtle">
                ↗
              </span>
            </a>
            <AnimatePresence custom={edge}>
              {open === i && (
                <motion.span
                  aria-hidden
                  custom={edge}
                  variants={variants}
                  initial="hidden"
                  animate="shown"
                  exit="hidden"
                  transition={{ duration: reduce ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute inset-0 flex items-center overflow-hidden bg-primary text-primary-fg"
                >
                  <motion.span
                    className="flex w-max items-center text-[34px] leading-none font-semibold tracking-tight whitespace-nowrap"
                    animate={reduce ? undefined : { x: ['0%', '-50%'] }}
                    transition={{ duration: 9, ease: 'linear', repeat: Infinity }}
                  >
                    {Array.from({ length: 12 }, (_, k) => (
                      <span key={k} className="flex items-center gap-6 pr-6">
                        {label}
                        <img src={PHOTOS[(i + k) % PHOTOS.length]} alt="" draggable={false} className="h-9 w-16 rounded-full object-cover ring-2 ring-white/40" />
                      </span>
                    ))}
                  </motion.span>
                </motion.span>
              )}
            </AnimatePresence>
          </li>
        ))}
      </ul>
    </nav>
  )
}
