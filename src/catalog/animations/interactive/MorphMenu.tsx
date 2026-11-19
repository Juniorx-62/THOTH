import { useState } from 'react'
import { motion, useReducedMotionConfig, type Transition } from 'motion/react'

export interface MorphMenuProps {
  /** Timing of the lines folding into an X and back. */
  transition?: Transition
  /** Called with the new state on every click (open the menu here). */
  onOpenChange?: (open: boolean) => void
  className?: string
}

const line = 'absolute left-1/2 block h-0.5 w-6 -translate-x-1/2 rounded-full bg-fg'

/**
 * A menu button whose three lines fold into an X instead of swapping icons:
 * the top and bottom lines meet in the middle and turn, the middle one
 * shrinks away. The button says its state with aria-expanded and its label
 * changes with it. With reduced motion the icon changes at once.
 */
export function MorphMenu({
  transition = { type: 'spring', duration: 0.38, bounce: 0.3 },
  onOpenChange,
  className = '',
}: MorphMenuProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [open, setOpen] = useState(false)
  const t = reduce ? { duration: 0 } : transition

  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={open ? 'Fechar menu' : 'Abrir menu'}
      onClick={() => {
        setOpen(!open)
        onOpenChange?.(!open)
      }}
      className={`relative grid size-14 place-items-center rounded-xl border border-border-strong bg-surface-elevated shadow-sm focus-visible:outline-2 focus-visible:outline-ring ${className}`}
    >
      <motion.span aria-hidden className={line} style={{ top: 19 }} animate={open ? { top: 27, rotate: 45 } : { top: 19, rotate: 0 }} transition={t} />
      <motion.span aria-hidden className={line} style={{ top: 27 }} animate={{ opacity: open ? 0 : 1, scaleX: open ? 0.2 : 1 }} transition={t} />
      <motion.span aria-hidden className={line} style={{ top: 35 }} animate={open ? { top: 27, rotate: -45 } : { top: 35, rotate: 0 }} transition={t} />
    </button>
  )
}
