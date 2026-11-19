import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotionConfig, useScroll, useSpring } from 'motion/react'

export interface ScrollProgressProps {
  /** Smooths the bar with a spring, taking the jolts out of the mouse wheel. */
  smooth?: boolean
  /** Lines of placeholder text in the article. */
  lines?: number
}

/**
 * A bar follows how far the article has been read, with useScroll. Here the
 * article scrolls inside its own box; for the whole page, call useScroll()
 * without a container and pin the bar to the top of the screen.
 */
export function ScrollProgress({
  smooth = true,
  lines = 14,
}: ScrollProgressProps) {
  const container = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ container })
  const spring = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })
  // Reduced motion: the bar follows the scroll exactly, without the spring.
  const reduce = useReducedMotionConfig()
  const [percent, setPercent] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setPercent(Math.round(v * 100)))

  return (
    <div className="relative w-72 max-w-full overflow-hidden rounded-xl border border-border bg-surface">
      <div role="progressbar" aria-label="Progresso da leitura" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="h-1 bg-muted">
        <motion.div className="h-full origin-left bg-primary-emphasis" style={{ scaleX: smooth && !reduce ? spring : scrollYProgress }} />
      </div>
      <div ref={container} tabIndex={0} role="region" aria-label="Artigo com rolagem" className="h-56 overflow-y-auto p-4">
        <p className="mb-3 text-sm font-medium text-fg">Progresso da leitura · {percent}%</p>
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} className="mb-2.5 block h-2 rounded-full bg-muted" style={{ width: `${60 + ((i * 37) % 40)}%` }} />
        ))}
      </div>
    </div>
  )
}
