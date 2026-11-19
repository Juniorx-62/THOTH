import { useState, type ReactNode } from 'react'
import { motion, useReducedMotionConfig, type Transition } from 'motion/react'

export interface CheckDrawProps {
  /** Timing of the stroke being drawn (and erased). */
  transition?: Transition
  /** Starts checked. */
  defaultChecked?: boolean
  onChange?: (checked: boolean) => void
  children?: ReactNode
  className?: string
}

/**
 * A checkbox whose tick is drawn stroke by stroke (pathLength) instead of
 * popping in, so you see the task being done. The box fills in step with it.
 * It is a real checkbox for assistive technology (role and aria-checked).
 * With reduced motion the tick appears and disappears at once.
 */
export function CheckDraw({
  transition = { duration: 0.26, ease: [0.16, 1, 0.3, 1], delay: 0.06 },
  defaultChecked = true,
  onChange,
  children = 'Publicar a nova versão',
  className = '',
}: CheckDrawProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [checked, setChecked] = useState(defaultChecked)

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => {
        setChecked(!checked)
        onChange?.(!checked)
      }}
      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-fg hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${className}`}
    >
      <span className={`grid size-6 place-items-center rounded-md border transition-colors duration-200 ${checked ? 'border-success bg-success' : 'border-border-strong bg-surface'}`}>
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            fill="none"
            stroke="white"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
            transition={reduce ? { duration: 0 } : transition}
          />
        </svg>
      </span>
      {children}
    </button>
  )
}
