import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotionConfig, type Transition } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons'

export interface IconSwapProps {
  /** Timing of the swap between the two icons. */
  transition?: Transition
  /** How long the confirmation stays before the button goes back, in ms. */
  resetAfter?: number
  /** Does the copying, e.g. () => navigator.clipboard.writeText(token). */
  onCopy?: () => void
  className?: string
}

/**
 * A copy button that swaps its icon for a tick, with a blur and a change of
 * scale, and goes back on its own. The label changes with the icon, so the
 * confirmation is also read out. With reduced motion the icons only fade.
 */
export function IconSwap({
  transition = { duration: 0.18, ease: [0.2, 0, 0, 1] },
  resetAfter = 1400,
  onCopy,
  className = '',
}: IconSwapProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = () => {
    onCopy?.()
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), resetAfter)
  }

  const hidden = reduce ? { opacity: 0 } : { opacity: 0, scale: 0.5, filter: 'blur(3px)' }
  const shown = reduce ? { opacity: 1 } : { opacity: 1, scale: 1, filter: 'blur(0px)' }

  return (
    <button
      type="button"
      onClick={copy}
      className={`flex items-center gap-2 rounded-lg border border-border-strong bg-surface-elevated px-3 py-2 text-sm text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${className}`}
    >
      <span className="relative grid size-4 place-items-center">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={copied ? 'check' : 'copy'} initial={hidden} animate={shown} exit={hidden} transition={transition} className="absolute inset-0 grid place-items-center">
            {copied ? <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-4 text-success" /> : <HugeiconsIcon icon={Copy01Icon} aria-hidden className="size-4" />}
          </motion.span>
        </AnimatePresence>
      </span>
      <span aria-live="polite">{copied ? 'Copiado' : 'Copiar token'}</span>
    </button>
  )
}
