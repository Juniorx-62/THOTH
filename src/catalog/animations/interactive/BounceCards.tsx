import { motion, useReducedMotionConfig } from 'motion/react'

export interface BounceCardsProps {
  /** Seconds between one card and the next bouncing in. */
  stagger?: number
  /** How far apart the cards land, in px. */
  spread?: number
  className?: string
}

const CARDS = [
  { title: 'Manhã', tone: 1, rot: -9 },
  { title: 'Tarde', tone: 2, rot: -3 },
  { title: 'Noite', tone: 3, rot: 4 },
  { title: 'Madrugada', tone: 4, rot: 10 },
]

/**
 * A hand of cards that bounces onto the table: each drops in from above with
 * a springy overshoot, one after another, landing fanned at its own angle;
 * on hover a card straightens and lifts above the others. Cards are plain
 * figures with captions. With reduced motion they are already in place.
 */
export function BounceCards({
  stagger = 0.12,
  spread = 74,
  className = '',
}: BounceCardsProps) {
  const reduce = useReducedMotionConfig() ?? false
  return (
    <ul aria-label="Momentos do dia" className={`relative m-0 h-60 w-[min(420px,100%)] max-w-full list-none p-0 ${className}`}>
      {CARDS.map((c, i) => (
        <motion.li
          key={c.title}
          initial={reduce ? false : { y: -260, opacity: 0, rotate: c.rot * 3 }}
          animate={{ y: 0, opacity: 1, rotate: c.rot }}
          whileHover={reduce ? undefined : { rotate: 0, y: -16, scale: 1.06, zIndex: 20 }}
          transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 11, delay: i * stagger }}
          className="absolute top-8 left-1/2 grid h-44 w-32 place-items-end rounded-xl border-4 border-surface-elevated p-3 shadow-lg"
          style={{
            marginLeft: -64 + (i - (CARDS.length - 1) / 2) * spread,
            zIndex: i,
            background: `linear-gradient(160deg, var(--color-chart-${c.tone}), color-mix(in oklab, var(--color-chart-${c.tone}) 35%, var(--color-surface-elevated)))`,
          }}
        >
          <span className="text-sm font-semibold text-primary-fg">{c.title}</span>
        </motion.li>
      ))}
    </ul>
  )
}
