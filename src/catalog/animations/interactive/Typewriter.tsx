import { useEffect, useRef, useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface TypewriterProps {
  text?: string
  /** More sentences after `text`: each is typed, held, then erased for the next. */
  more?: string[]
  /** Time per character, in ms. */
  speed?: number
  /** Wait before the first character, in ms. */
  delay?: number
  /** How long a finished sentence stays before it is erased, in ms (with `more`). */
  hold?: number
  /** Holds the typing and the caret. Until it first plays, the whole line rests shown. */
  paused?: boolean
}

/**
 * The characters appear at a fixed pace, with a blinking caret. Timers set the
 * pace per character; screen readers get the whole line at once. With `more`,
 * the sentences take turns: typed, held, erased (twice as fast), next.
 */
export function Typewriter({
  text = 'bun create thoth-lab',
  more = [],
  speed = 45,
  delay = 200,
  hold = 1600,
  paused = false,
}: TypewriterProps) {
  const reduce = useReducedMotionConfig()
  const lines = [text, ...more]
  const [line, setLine] = useState(0)
  const current = lines[line % lines.length]
  const [count, setCount] = useState(paused ? current.length : 0)
  const [erasing, setErasing] = useState(false)
  const wasPaused = useRef(paused)

  useEffect(() => {
    if (paused) {
      wasPaused.current = true
      return
    }
    // Playing again with the whole line shown (at rest, or done): type it from the start.
    if (wasPaused.current) {
      wasPaused.current = false
      if (count >= current.length && !reduce && lines.length === 1) return setCount(0)
    }
    // Reduced motion: the line is simply there (and the next one after the hold).
    if (reduce) {
      setCount(current.length)
      if (lines.length < 2) return
      const t = setTimeout(() => setLine((l) => l + 1), hold * 2)
      return () => clearTimeout(t)
    }
    let timer: ReturnType<typeof setTimeout>
    if (erasing) {
      if (count === 0) {
        setErasing(false)
        setLine((l) => l + 1)
        return
      }
      timer = setTimeout(() => setCount((c) => c - 1), speed / 2)
    } else if (count < current.length) timer = setTimeout(() => setCount((c) => c + 1), count === 0 ? delay : speed)
    else if (lines.length > 1) timer = setTimeout(() => setErasing(true), hold)
    else return
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, paused, reduce, current, speed, delay, hold, erasing, lines.length])

  return (
    <p className="font-mono text-lg text-fg">
      <span className="sr-only">{current}</span>
      <span aria-hidden>{current.slice(0, count)}</span>
      <span
        aria-hidden
        className={`ml-0.5 inline-block h-5 w-2 translate-y-0.5 bg-primary-emphasis ${reduce ? '' : 'animate-pulse'} ${paused ? '[animation-play-state:paused]' : ''}`}
      />
    </p>
  )
}
