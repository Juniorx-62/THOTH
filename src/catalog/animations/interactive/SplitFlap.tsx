import { useEffect, useRef, useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface SplitFlapProps {
  /** Phrases the board flips through, like a departure board. */
  words?: string[]
  /** How long each phrase stays, in ms. */
  hold?: number
  /** Time per intermediate letter, in ms. */
  speed?: number
  /** Number of tiles: keeps the board width steady. */
  tiles?: number
  /** Holds the board on the current phrase. */
  paused?: boolean
  className?: string
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

/**
 * A split-flap board: each tile runs through letters until it lands on the
 * next phrase, tiles starting one after another from the left. The tiles are
 * text that changes with a short flip (CSS 3D); screen readers get the current
 * phrase once, through a polite live region. With reduced motion the board
 * switches phrases without the flips.
 */
export function SplitFlap({
  words = ['RECIFE 14:20', 'GRAMADO 15:05', 'BONITO 16:40'],
  hold = 2600,
  speed = 50,
  tiles = 13,
  paused = false,
  className = '',
}: SplitFlapProps) {
  const reduce = useReducedMotionConfig() ?? false
  const pad = (s: string) => s.toUpperCase().slice(0, tiles).padEnd(tiles, ' ')
  const [index, setIndex] = useState(0)
  const [shown, setShown] = useState(() => pad(words[0] ?? ''))
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // Flip towards the target phrase, one step per tick.
  useEffect(() => {
    const target = pad(words[index % Math.max(1, words.length)] ?? '')
    if (reduce) return setShown(target)
    let step = 0
    const tick = () => {
      step++
      let done = true
      setShown((cur) =>
        [...cur]
          .map((ch, i) => {
            if (ch === target[i]) return ch
            // Tile i starts after i steps and lands after a few letters.
            if (step < i + 4) {
              done = false
              return step < i ? ch : GLYPHS[(step * 7 + i * 3) % GLYPHS.length]
            }
            return target[i]
          })
          .join(''),
      )
      if (!done) timer.current = setTimeout(tick, speed)
    }
    tick()
    return () => clearTimeout(timer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, reduce, speed, tiles, words.join('|')])

  useEffect(() => {
    if (paused || words.length < 2) return
    const t = setInterval(() => setIndex((i) => (i + 1) % words.length), hold)
    return () => clearInterval(t)
  }, [paused, hold, words.length])

  return (
    <div className={`max-w-full ${className}`}>
      <p className="sr-only" aria-live="polite">
        {words[index % Math.max(1, words.length)]}
      </p>
      <div aria-hidden className="flex flex-wrap justify-center gap-1 font-mono text-xl font-semibold text-fg [perspective:400px]">
        {[...shown].map((ch, i) => (
          <span
            key={`${i}-${ch}`}
            className={`relative grid h-10 w-7 place-items-center rounded-md border border-border-strong bg-surface-elevated shadow-sm`}
            style={reduce ? undefined : { animation: 'split-flap 0.12s ease-out' }}
          >
            {ch}
            <span className="absolute inset-x-0 top-1/2 h-px bg-background" />
          </span>
        ))}
      </div>
      <style>{'@keyframes split-flap { from { transform: rotateX(-80deg); } to { transform: none; } }'}</style>
    </div>
  )
}
