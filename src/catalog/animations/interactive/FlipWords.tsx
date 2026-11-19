import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotionConfig, type Transition } from 'motion/react'

export interface FlipWordsProps {
  /** The words that take turns in the sentence. */
  words?: string[]
  /** How long each word stays, in ms. */
  interval?: number
  /** Timing of each turn. */
  transition?: Transition
  /** Text before the turning word. */
  before?: string
  /** Text after the turning word. */
  after?: string
  /** Stops on the current word. */
  paused?: boolean
  className?: string
}

/**
 * A sentence with one word that turns over in 3D, like a flap display, to
 * show the next one from a list. The word rotates around a point behind it
 * (transform-origin with a negative z), so it rolls instead of folding flat.
 * With reduced motion the words only cross-fade.
 */
export function FlipWords({
  words = ['mais rápidas', 'acessíveis', 'mais calmas', 'bonitas'],
  interval = 1800,
  transition = { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  before = 'Interfaces',
  after = 'de verdade',
  paused = false,
  className = '',
}: FlipWordsProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [index, setIndex] = useState(0)
  const count = words.length
  const list = words.join('\n')

  // A new list starts from its first word.
  useEffect(() => setIndex(0), [list])
  useEffect(() => {
    if (paused || count < 2) return
    const t = setInterval(() => setIndex((i) => (i + 1) % count), interval)
    return () => clearInterval(t)
  }, [paused, count, interval])

  const word = words[index % Math.max(1, count)] ?? ''
  return (
    <p className={`text-2xl font-semibold tracking-tight text-fg ${className}`}>
      {before}{' '}
      <span className="relative inline-block align-bottom [perspective:600px]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={word + index}
            initial={reduce ? { opacity: 0 } : { rotateX: 90, opacity: 0, y: '30%' }}
            animate={reduce ? { opacity: 1 } : { rotateX: 0, opacity: 1, y: '0%' }}
            exit={reduce ? { opacity: 0 } : { rotateX: -90, opacity: 0, y: '-30%' }}
            transition={transition}
            className="inline-block text-primary-emphasis [backface-visibility:hidden] [transform-origin:50%_50%_-0.5em]"
          >
            {word}
          </motion.span>
        </AnimatePresence>
      </span>{' '}
      {after}
    </p>
  )
}
