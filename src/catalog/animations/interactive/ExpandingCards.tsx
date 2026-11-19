import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion, useReducedMotionConfig, type Transition } from 'motion/react'

export interface ExpandingCardsProps {
  items?: string[]
  /** The morph between the card and its detail. */
  transition?: Transition
}

const ITEMS = ['Cores', 'Tipografia', 'Espaço']

/**
 * A card turns into its own detail view with layoutId: the card and its title
 * morph into place, and the detail's content fades in just after. Escape or
 * Fechar turns it back into the card.
 */
export function ExpandingCards({
  items = ITEMS,
  transition = { type: 'spring', duration: 0.45, bounce: 0.15 },
}: ExpandingCardsProps) {
  const [open, setOpen] = useState<string | null>(null)
  const reduce = useReducedMotionConfig()
  const t = reduce ? { duration: 0 } : transition
  // Its own layout ids: two of these on a page never morph into each other.
  const group = useId()
  const opener = useRef<HTMLButtonElement | null>(null)
  const closeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (open) closeButton.current?.focus({ preventScroll: true })
  }, [open])
  const close = () => {
    setOpen(null)
    opener.current?.focus({ preventScroll: true })
  }

  return (
    <LayoutGroup id={group}>
      <div className="relative grid h-56 w-80 max-w-full grid-cols-3 gap-2">
        {items.map((item) => (
          <motion.button
            key={item}
            type="button"
            layoutId={`card-${item}`}
            onClick={(e) => {
              opener.current = e.currentTarget
              setOpen(item)
            }}
            transition={t}
            className="flex flex-col justify-end rounded-xl border border-border bg-surface-elevated p-3 text-left"
          >
            <motion.span layoutId={`title-${item}`} transition={t} className="text-sm font-medium text-fg">
              {item}
            </motion.span>
          </motion.button>
        ))}
        <AnimatePresence>
          {open && (
            <motion.div
              layoutId={`card-${open}`}
              transition={t}
              role="dialog"
              aria-label={open}
              onKeyDown={(e) => e.key === 'Escape' && close()}
              className="absolute inset-0 z-10 flex flex-col gap-3 rounded-xl border border-border-strong bg-surface-overlay p-4 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <motion.span layoutId={`title-${open}`} transition={t} className="text-md font-medium text-fg">
                  {open}
                </motion.span>
                <button ref={closeButton} type="button" onClick={close} className="rounded-md px-2 py-1 text-xs text-fg-muted hover:bg-muted">
                  Fechar
                </button>
              </div>
              {/* The content arrives once the card has nearly grown, and leaves first. */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { delay: reduce ? 0 : 0.12 } }}
                exit={{ opacity: 0, transition: { duration: 0.08 } }}
                className="flex flex-col gap-2"
              >
                {[90, 70, 80].map((w, i) => (
                  <span key={i} className="h-2 rounded-full bg-muted" style={{ width: `${w}%` }} />
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  )
}
