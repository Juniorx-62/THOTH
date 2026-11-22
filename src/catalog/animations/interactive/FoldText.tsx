import { motion, useReducedMotionConfig, type Transition } from 'motion/react'

export interface FoldTextProps {
  text?: string
  /** How far each letter starts folded away, in degrees. */
  angle?: number
  /** Time between one letter and the next, in seconds. */
  stagger?: number
  /** Wait before the first letter, in seconds. */
  delay?: number
  /** Curve and length of each letter's unfold. */
  transition?: Transition
  className?: string
}

/**
 * Letters unfold into place like creased paper opening flat: each one swings
 * up from its bottom edge, one after another, with a shadow that lifts as it
 * opens. It plays when it mounts (remount it to play again). Screen readers get
 * the plain text; with reduced motion the letters only fade in.
 */
export function FoldText({
  text = 'Desdobrar',
  angle = 92,
  stagger = 0.05,
  delay = 0,
  transition = { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
  className = '',
}: FoldTextProps) {
  const reduce = useReducedMotionConfig() ?? false
  return (
    <p className={`m-0 text-4xl font-semibold tracking-tight text-fg [perspective:700px] ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex flex-wrap justify-center">
        {[...text].map((ch, i) => (
          <motion.span
            key={i}
            className="inline-block origin-bottom whitespace-pre"
            initial={reduce ? { opacity: 0 } : { rotateX: angle, opacity: 0, filter: 'brightness(0.4)' }}
            animate={reduce ? { opacity: 1 } : { rotateX: 0, opacity: 1, filter: 'brightness(1)' }}
            transition={{ ...transition, delay: delay + i * stagger }}
          >
            {ch}
          </motion.span>
        ))}
      </span>
    </p>
  )
}
