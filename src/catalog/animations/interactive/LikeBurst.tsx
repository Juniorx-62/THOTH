import { useState } from 'react'
import { motion, useReducedMotionConfig, type Transition } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { FavouriteIcon } from '@hugeicons/core-free-icons'

export interface LikeBurstProps {
  /** How many particles fly out when it is liked (0 turns them off). */
  particles?: number
  /** How far the particles fly, in px. */
  distance?: number
  /** Timing of the heart's jump. */
  transition?: Transition
  /** Timing of the particles. */
  particleTransition?: Transition
  /** Starts liked. */
  defaultLiked?: boolean
  onChange?: (liked: boolean) => void
  className?: string
}

/**
 * A like toggle: the heart jumps back to its size, past it with a spring, and
 * a ring of particles flies out and shrinks away. Only liking celebrates;
 * unliking just switches the icon. The button says its state with
 * aria-pressed. With reduced motion the icon switches without the jump or the
 * particles.
 */
export function LikeBurst({
  particles = 8,
  distance = 34,
  transition = { type: 'spring', duration: 0.52, bounce: 0.55 },
  particleTransition = { duration: 0.52, ease: [0.16, 1, 0.3, 1] },
  defaultLiked = false,
  onChange,
  className = '',
}: LikeBurstProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [liked, setLiked] = useState(defaultLiked)
  // Each like is a new burst: new keys replay the heart and the particles.
  const [burst, setBurst] = useState(0)

  const toggle = () => {
    const next = !liked
    setLiked(next)
    if (next) setBurst((b) => b + 1)
    onChange?.(next)
  }

  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={liked ? 'Descurtir' : 'Curtir'}
      onClick={toggle}
      className={`relative grid size-16 place-items-center rounded-full border border-border-strong bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${className}`}
    >
      <motion.span key={`heart-${burst}-${liked}`} initial={liked && !reduce ? { scale: 0.4 } : false} animate={{ scale: 1 }} transition={transition}>
        <HugeiconsIcon icon={FavouriteIcon} aria-hidden className={liked ? 'size-7 fill-error text-error' : 'size-7 text-fg-muted'} />
      </motion.span>
      {liked &&
        !reduce &&
        burst > 0 &&
        Array.from({ length: particles }, (_, i) => {
          const a = (i / particles) * Math.PI * 2
          return (
            <motion.span
              key={`${burst}-${i}`}
              aria-hidden
              className="pointer-events-none absolute size-1.5 rounded-full bg-error"
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{ x: Math.cos(a) * distance, y: Math.sin(a) * distance, opacity: 0, scale: 0.4 }}
              transition={particleTransition}
            />
          )
        })}
    </button>
  )
}
