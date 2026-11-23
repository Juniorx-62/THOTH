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

const NOTES = ['Começo de tudo', 'Ensaios e filmes', 'Quem somos', 'Vamos conversar']

/**
 * A menu button that opens a full-height panel: two coloured sheets sweep in
 * first, the panel follows, and then the links rise one after another, each
 * numbered, with a line of social links and an e-mail at the foot. It is a
 * disclosure: the button toggles aria-expanded, Escape closes the panel and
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
  const d = reduce ? 0 : 0.5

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
    <div className={`relative h-80 w-[min(480px,100%)] max-w-full overflow-hidden rounded-2xl border border-border bg-surface ${className}`}>
      <div className="relative z-30 flex items-center justify-between p-5">
        <span className="flex items-center gap-2 text-md font-semibold tracking-tight text-fg">
          <span aria-hidden className="grid size-6 place-items-center rounded-full border-2 border-current">
            <span className="size-1.5 rounded-full bg-current" />
          </span>
          Estúdio Aurora
        </span>
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="flex h-control-md items-center gap-2 rounded-full border border-border-strong bg-surface-elevated/80 px-4 text-sm font-medium text-fg"
        >
          {open ? 'Fechar' : 'Menu'}
          <span aria-hidden className="grid gap-[3px]">
            <span className={`block h-0.5 w-4 rounded-full bg-current transition-transform ${open ? 'translate-y-[2.5px] rotate-45' : ''}`} />
            <span className={`block h-0.5 w-4 rounded-full bg-current transition-transform ${open ? '-translate-y-[2.5px] -rotate-45' : ''}`} />
          </span>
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
                className="absolute inset-y-0 z-10 w-[72%]"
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
              className="absolute inset-y-0 z-20 flex w-[72%] flex-col justify-between bg-background pt-20 pb-5 shadow-2xl"
              style={{ [side]: 0 }}
            >
              <ul className="m-0 flex list-none flex-col px-7 py-0">
                {items.map((label, i) => (
                  <motion.li
                    key={label}
                    initial={reduce ? false : { y: 28, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: reduce ? 0 : 0.35 + i * stagger, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="border-b border-border"
                  >
                    <a href="#" onClick={(e) => e.preventDefault()} className="group flex items-baseline gap-3 py-2.5 text-fg">
                      <span className="font-mono text-2xs text-fg-subtle tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                      <span className="text-[26px] leading-none font-semibold tracking-tight transition-transform duration-300 group-hover:translate-x-1.5 group-hover:text-primary-emphasis">{label}</span>
                      <span className="ml-auto hidden text-xs text-fg-subtle @sm:inline">{NOTES[i % NOTES.length]}</span>
                    </a>
                  </motion.li>
                ))}
              </ul>
              <motion.div
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: reduce ? 0 : 0.35 + items.length * stagger, duration: 0.4 }}
                className="flex flex-col gap-1.5 px-7 text-xs text-fg-subtle"
              >
                <span className="flex gap-4 text-fg-muted">
                  <span>Instagram</span>
                  <span>Behance</span>
                  <span>Vimeo</span>
                </span>
                <span>ola@estudioaurora.com.br</span>
              </motion.div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
