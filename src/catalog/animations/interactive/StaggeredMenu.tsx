import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react'

export interface StaggeredMenuProps {
  /** Links in the panel. */
  items?: string[]
  /** Seconds between one link and the next entering. */
  stagger?: number
  /** Which side the panel opens from. */
  side?: 'left' | 'right'
  className?: string
}

/**
 * A menu button that opens a full-height panel: two coloured sheets sweep in
 * first, the panel follows, and then the links rise one after another. It is
 * a disclosure: the button toggles aria-expanded, Escape closes the panel and
 * returns focus to the button, and the panel only exists while open. With
 * reduced motion the panel simply appears.
 */
export function StaggeredMenu({
  items = ['Início', 'Projetos', 'Estúdio', 'Contato'],
  stagger = 0.08,
  side = 'right',
  className = '',
}: StaggeredMenuProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const id = useId()
  const from = side === 'right' ? '100%' : '-100%'
  const d = reduce ? 0 : 0.45

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className={`relative h-72 w-[min(420px,100%)] max-w-full overflow-hidden rounded-2xl border border-border bg-surface ${className}`}>
      <div className="flex items-center justify-between p-4">
        <span className="text-md font-semibold text-fg">Estúdio Aurora</span>
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="relative z-30 h-control-md rounded-full border border-border-strong bg-surface-elevated px-4 text-sm font-medium text-fg"
        >
          {open ? 'Fechar' : 'Menu'}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <>
            {['var(--color-chart-2)', 'var(--color-chart-1)'].map((tone, i) => (
              <motion.div
                key={tone}
                aria-hidden
                initial={{ x: from }}
                animate={{ x: '0%' }}
                exit={{ x: from }}
                transition={{ duration: d, delay: reduce ? 0 : i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-y-0 z-10 w-3/4"
                style={{ [side]: 0, background: tone }}
              />
            ))}
            <motion.nav
              id={id}
              aria-label="Menu principal"
              initial={{ x: from }}
              animate={{ x: '0%' }}
              exit={{ x: from }}
              transition={{ duration: d, delay: reduce ? 0 : 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-y-0 z-20 w-3/4 bg-surface-elevated pt-20"
              style={{ [side]: 0 }}
            >
              <ul className="m-0 flex list-none flex-col gap-1 p-6">
                {items.map((label, i) => (
                  <motion.li
                    key={label}
                    initial={reduce ? false : { y: 24, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: reduce ? 0 : 0.35 + i * stagger, duration: 0.4 }}
                  >
                    <a href="#" onClick={(e) => e.preventDefault()} className="block py-1 text-2xl font-semibold text-fg hover:text-primary">
                      {label}
                    </a>
                  </motion.li>
                ))}
              </ul>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
