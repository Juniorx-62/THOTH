import { useEffect, useRef, useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface TypewriterProps {
  text?: string
  /** Time per character, in ms. */
  speed?: number
  /** Wait before the first character, in ms. */
  delay?: number
  /** Holds the typing and the caret. Until it first plays, the whole line rests shown. */
  paused?: boolean
}

/**
 * The characters appear at a fixed pace, with a blinking caret. Timers set the
 * pace per character; screen readers get the whole line at once.
 */
export function Typewriter({
  text = 'bun create thoth-lab',
  speed = 45,
  delay = 200,
  paused = false,
}: TypewriterProps) {
  const reduce = useReducedMotionConfig()
  const [count, setCount] = useState(paused ? text.length : 0)
  const wasPaused = useRef(paused)

  useEffect(() => {
    if (paused) {
      wasPaused.current = true
      return
    }
    // Playing again with the whole line shown (at rest, or done): type it from the start.
    if (wasPaused.current) {
      wasPaused.current = false
      if (count >= text.length && !reduce) return setCount(0)
    }
    // Reduced motion: the line is simply there.
    if (reduce) return setCount(text.length)
    if (count >= text.length) return
    const timer = setTimeout(() => setCount((c) => c + 1), count === 0 ? delay : speed)
    return () => clearTimeout(timer)
  }, [count, paused, reduce, text, speed, delay])

  return (
    <p className="font-mono text-lg text-fg">
      <span className="sr-only">{text}</span>
      <span aria-hidden>{text.slice(0, count)}</span>
      <span
        aria-hidden
        className={`ml-0.5 inline-block h-5 w-2 translate-y-0.5 bg-primary-emphasis ${reduce ? '' : 'animate-pulse'} ${paused ? '[animation-play-state:paused]' : ''}`}
      />
    </p>
  )
}
