import { useState } from 'react'
import { motion, useReducedMotionConfig } from 'motion/react'

export interface LetterShuffleProps {
  text?: string
  /** How many random letters each reel passes before it lands. */
  spins?: number
  /** Length of each reel, in seconds. */
  duration?: number
  /** Time between one letter and the next, in seconds. */
  stagger?: number
  /** Plays again when the mouse comes over it. */
  replayOnHover?: boolean
  className?: string
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

/** The same pseudo-random letters on the server and in the browser. */
const glyph = (i: number, k: number) => GLYPHS[(i * 7 + k * 13 + 5) % GLYPHS.length]

/**
 * Each letter is a little reel that slides up through a few random letters
 * and lands on its own, like a slot machine, one letter after another. It
 * plays when it mounts and, with `replayOnHover`, again under the mouse.
 * Screen readers get the plain text; with reduced motion the text just shows.
 */
export function LetterShuffle({
  text = 'SORTE GRANDE',
  spins = 5,
  duration = 0.6,
  stagger = 0.04,
  replayOnHover = true,
  className = '',
}: LetterShuffleProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [run, setRun] = useState(0)
  return (
    <p
      className={`m-0 inline-flex flex-wrap justify-center font-mono text-3xl font-semibold text-fg ${className}`}
      onPointerEnter={(e) => replayOnHover && e.pointerType === 'mouse' && setRun((r) => r + 1)}
    >
      <span className="sr-only">{text}</span>
      {[...text].map((ch, i) =>
        ch === ' ' || reduce ? (
          <span key={i} aria-hidden className="inline-block whitespace-pre">
            {ch}
          </span>
        ) : (
          <span key={i} aria-hidden className="relative inline-block h-[1.2em] overflow-hidden leading-[1.2]">
            <motion.span
              key={run}
              className="flex flex-col"
              initial={{ y: `-${spins * 1.2}em` }}
              animate={{ y: '0em' }}
              transition={{ duration, delay: i * stagger, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* The real letter on top: the reel slides down onto it. */}
              <span>{ch}</span>
              {Array.from({ length: spins }, (_, k) => (
                <span key={k} className="text-primary-emphasis">
                  {glyph(i, k)}
                </span>
              ))}
            </motion.span>
          </span>
        ),
      )}
    </p>
  )
}
