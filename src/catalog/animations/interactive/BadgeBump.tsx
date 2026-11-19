import { useState } from 'react'
import { motion, useReducedMotionConfig, type Transition } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Notification01Icon } from '@hugeicons/core-free-icons'

export interface BadgeBumpProps {
  /** The size the number starts from on each change (1 = no jump). */
  scale?: number
  /** Timing of the number settling back to its size. */
  transition?: Transition
  /** The count it starts with. */
  defaultCount?: number
  className?: string
}

/**
 * A notification button whose counter jumps on every change: the number gets
 * a new key, so it starts a little bigger and higher and settles back with a
 * spring, without pushing anything around it. Here each click adds one; in an
 * app the count comes from your data. With reduced motion the number just
 * changes.
 */
export function BadgeBump({
  scale = 1.5,
  transition = { type: 'spring', duration: 0.4, bounce: 0.5 },
  defaultCount = 3,
  className = '',
}: BadgeBumpProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [count, setCount] = useState(defaultCount)

  return (
    <button
      type="button"
      onClick={() => setCount((c) => c + 1)}
      aria-label={`Notificações: ${count}`}
      className={`relative grid size-12 place-items-center rounded-xl border border-border-strong bg-surface-elevated text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${className}`}
    >
      <HugeiconsIcon icon={Notification01Icon} aria-hidden className="size-5" />
      <motion.span
        key={count}
        aria-hidden
        initial={reduce ? false : { scale, y: -2 }}
        animate={{ scale: 1, y: 0 }}
        transition={transition}
        className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-error px-1 font-mono text-2xs font-medium text-white"
      >
        {count}
      </motion.span>
    </button>
  )
}
