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

/**
 * A stack of big links where a coloured strip flows in from the edge the
 * pointer entered (top or bottom), carrying the label repeated like a
 * marquee, and flows out through the edge it left by. The label itself stays
 * a normal link; the strip is decoration, hidden from screen readers.
 * Keyboard focus shows the strip too; with reduced motion it appears without
 * sliding and the marquee stands still.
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
    <nav aria-label="Menu" className={`w-[min(480px,100%)] max-w-full overflow-hidden rounded-2xl border border-border bg-surface ${className}`}>
      <ul className="divide-y divide-border">
        {items.map((label, i) => (
          <li
            key={label}
            className="relative h-16 overflow-hidden"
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
              className="flex h-full items-center px-6 text-xl font-semibold text-fg"
            >
              {label}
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
                  transition={{ duration: reduce ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute inset-0 flex items-center overflow-hidden bg-primary text-primary-fg"
                >
                  <motion.span
                    className="flex w-max text-xl font-semibold whitespace-nowrap"
                    animate={reduce ? undefined : { x: ['0%', '-50%'] }}
                    transition={{ duration: 8, ease: 'linear', repeat: Infinity }}
                  >
                    {Array.from({ length: 12 }, (_, k) => (
                      <span key={k} className="pr-8">
                        {label}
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
