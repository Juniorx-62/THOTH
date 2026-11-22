import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react'

export interface BubbleMenuProps {
  /** Links shown as bubbles. */
  items?: string[]
  /** Seconds between one bubble and the next popping in. */
  stagger?: number
  className?: string
}

const TONES = ['var(--color-chart-1)', 'var(--color-chart-2)', 'var(--color-chart-3)', 'var(--color-chart-4)']

/**
 * A round menu button that pops open a cluster of round links, each bubble
 * springing up from the button a moment after the last and nudging up when
 * hovered. The button is a disclosure (aria-expanded), Escape closes the
 * cluster and returns focus to it, and the bubbles are real links. With
 * reduced motion the bubbles appear in place.
 */
export function BubbleMenu({
  items = ['Início', 'Obras', 'Sobre', 'Contato'],
  stagger = 0.07,
  className = '',
}: BubbleMenuProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const id = useId()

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
    <div className={`relative flex h-64 w-[min(360px,100%)] max-w-full items-end justify-center overflow-hidden rounded-2xl border border-border bg-surface pb-6 ${className}`}>
      <AnimatePresence>
        {open && (
          <motion.ul
            id={id}
            aria-label="Menu"
            className="absolute bottom-24 m-0 flex list-none flex-wrap justify-center gap-3 p-0"
            initial="hidden"
            animate="shown"
            exit="hidden"
          >
            {items.map((label, i) => (
              <motion.li
                key={label}
                variants={{
                  hidden: { scale: 0, y: 40, opacity: 0, transition: { duration: reduce ? 0 : 0.2, delay: reduce ? 0 : (items.length - i) * 0.03 } },
                  shown: { scale: 1, y: 0, opacity: 1, transition: reduce ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 18, delay: i * stagger } },
                }}
              >
                <motion.a
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  whileHover={reduce ? undefined : { y: -4, scale: 1.06 }}
                  className="grid size-16 place-items-center rounded-full text-sm font-semibold text-primary-fg shadow-lg"
                  style={{ background: TONES[i % TONES.length] }}
                >
                  {label}
                </motion.a>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label="Menu"
        onClick={() => setOpen((o) => !o)}
        className="relative grid size-14 place-items-center rounded-full bg-primary text-primary-fg shadow-lg"
      >
        <span aria-hidden className="grid gap-1.5">
          <span className={`block h-0.5 w-5 rounded-full bg-current transition-transform ${open ? 'translate-y-1 rotate-45' : ''}`} />
          <span className={`block h-0.5 w-5 rounded-full bg-current transition-transform ${open ? '-translate-y-1 -rotate-45' : ''}`} />
        </span>
      </button>
    </div>
  )
}
