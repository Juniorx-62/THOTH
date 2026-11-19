import { useId, useState } from 'react'
import { AnimatePresence, motion, useReducedMotionConfig, type Transition } from 'motion/react'

export interface Page {
  id: string
  title: string
  /** Widths of the placeholder lines, in %. */
  lines: number[]
}

export interface DirectionalPagesProps {
  pages?: Page[]
  /** How far the pages travel, in px. */
  distance?: number
  transition?: Transition
}

const PAGES: Page[] = [
  { id: 'overview', title: 'Visão geral', lines: [80, 64, 72] },
  { id: 'tokens', title: 'Tokens', lines: [56, 88, 40] },
  { id: 'export', title: 'Exportar', lines: [70, 50, 84] },
]

/**
 * The new page comes in from the side it was picked on and the old one leaves
 * the other way: it gives tabs and steps a sense of place.
 */
export function DirectionalPages({
  pages = PAGES,
  distance = 40,
  transition = { type: 'spring', duration: 0.38, bounce: 0 },
}: DirectionalPagesProps) {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const reduce = useReducedMotionConfig()
  const d = reduce ? 0 : distance
  const id = useId()
  const page = pages[index]

  const go = (i: number) => {
    setDirection(i > index ? 1 : -1)
    setIndex(i)
  }

  return (
    <div className="flex w-72 max-w-full flex-col gap-3">
      <div role="tablist" aria-label="Páginas" className="flex gap-1 rounded-lg border border-border bg-background-subtle p-0.5">
        {pages.map((p, i) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            id={`${id}-tab-${p.id}`}
            aria-selected={i === index}
            aria-controls={`${id}-panel`}
            onClick={() => go(i)}
            className={`flex-1 rounded-md py-1 text-xs font-medium ${i === index ? 'bg-surface-elevated text-fg shadow-xs' : 'text-fg-muted'}`}
          >
            {p.title}
          </button>
        ))}
      </div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${page.id}`}
        className="relative h-36 overflow-hidden rounded-xl border border-border bg-surface"
      >
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.div
            key={page.id}
            custom={direction}
            variants={{
              enter: (dir: number) => ({ x: dir * d, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (dir: number) => ({ x: dir * -d, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={transition}
            className="absolute inset-0 flex flex-col gap-2.5 p-4"
          >
            <span className="text-sm font-medium text-fg">{page.title}</span>
            {page.lines.map((w, i) => (
              <span key={i} className="h-2 rounded-full bg-muted" style={{ width: `${w}%` }} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
