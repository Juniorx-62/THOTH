import { useEffect, useRef, useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface TextScrambleProps {
  /** The text that gets deciphered. */
  text?: string
  /** The characters shown while a letter is still scrambled. */
  characters?: string
  /** How long the whole text takes to settle, in ms. */
  duration?: number
  /** Plays again 1.4 s after it settles. */
  loop?: boolean
  /** Holds the effect where it is (it carries on when unpaused). */
  paused?: boolean
  className?: string
}

/** The text with every letter not yet settled swapped for a random character. */
function scramble(text: string, characters: string, progress: number) {
  return text
    .split('')
    .map((ch, i) => (ch === ' ' || progress >= (i + 1) / text.length ? ch : characters[Math.floor(Math.random() * characters.length)]))
    .join('')
}

/**
 * A heading whose letters run through random characters and settle from left
 * to right, like a code being cracked. It plays when it mounts (remount it, or
 * change the text, to play again). Screen readers get the real text only; the
 * scrambling is decoration. The first render is the final text, so the server
 * and the browser agree, and with reduced motion it stays that way.
 */
export function TextScramble({
  text = 'Decifrando o THOTH',
  characters = '!<>-_\\/[]{}=+*^?#ΘΔΣΩ',
  duration = 1100,
  loop = false,
  paused = false,
  className = '',
}: TextScrambleProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [shown, setShown] = useState(text)
  /** How much of the current run has played, in ms (kept while paused). */
  const elapsed = useRef(0)

  // A new text (or new timing) plays from the start.
  useEffect(() => {
    elapsed.current = 0
  }, [text, characters, duration])

  useEffect(() => {
    if (reduce) {
      setShown(text)
      return
    }
    if (paused) return
    let frame = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    let last = performance.now()
    const tick = (now: number) => {
      elapsed.current += now - last
      last = now
      const progress = elapsed.current / Math.max(1, duration)
      setShown(scramble(text, characters, progress))
      if (progress < 1) frame = requestAnimationFrame(tick)
      else if (loop)
        timer = setTimeout(() => {
          elapsed.current = 0
          last = performance.now()
          frame = requestAnimationFrame(tick)
        }, 1400)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }, [reduce, paused, loop, text, characters, duration])

  return (
    <p className={`font-mono text-2xl font-semibold tracking-tight text-fg ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{shown}</span>
    </p>
  )
}
