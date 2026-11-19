import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { motion, useReducedMotionConfig, type Transition } from 'motion/react'

export interface SparklesTextProps {
  children?: ReactNode
  /** About how many stars are on screen at once. */
  count?: number
  /** Largest star, in px. */
  size?: number
  /** Colour token of the stars (accent, primary, info…). */
  color?: string
  /** One twinkle: its duration is each star's life. */
  transition?: Transition
  /** Wait before new stars start to appear, in ms. */
  delay?: number
  /** Stops the twinkling and leaves the stars where they rest. */
  paused?: boolean
  className?: string
}

const STAR = 'M12 0C12.7 6.4 17.6 11.3 24 12C17.6 12.7 12.7 17.6 12 24C11.3 17.6 6.4 12.7 0 12C6.4 11.3 11.3 6.4 12 0Z'

/**
 * Where the stars rest (percent of the text box, scale): fixed, so the server
 * and the first render draw the same frame, and the frame shown when paused
 * or with reduced motion.
 */
const RESTING = [
  { x: 2, y: -18, s: 0.85 },
  { x: 24, y: 126, s: 0.55 },
  { x: 41, y: -34, s: 0.7 },
  { x: 61, y: 130, s: 0.8 },
  { x: 80, y: -24, s: 1 },
  { x: 99, y: 98, s: 0.6 },
  { x: 106, y: 12, s: 0.75 },
  { x: -6, y: 72, s: 0.5 },
  { x: 47, y: 46, s: 0.4 },
  { x: 88, y: 140, s: 0.5 },
  { x: 11, y: 116, s: 0.6 },
  { x: 69, y: 40, s: 0.35 },
]

interface Star {
  id: number
  x: number
  y: number
  size: number
  light: boolean
  /** A resting star: twinkles out after this many seconds. */
  outAt?: number
  /** performance.now() after which the star is gone and can be dropped. */
  dies: number
}

const rand = (min: number, max: number) => min + Math.random() * (max - min)

/**
 * Small stars appear and fade around a title, each time somewhere else. Keep
 * it for celebrations and launches. With reduced motion (or paused) the stars
 * stay still. New stars are drawn at random only after mounting, so the
 * server and the browser render the same resting frame.
 */
export function SparklesText({
  children = 'Plano Pro ativado',
  count = 12,
  size = 24,
  color = 'accent',
  transition = { duration: 1.4, ease: [0.65, 0, 0.35, 1] },
  delay = 0,
  paused = false,
  className = 'text-2xl font-semibold tracking-tight text-balance text-fg',
}: SparklesTextProps) {
  const reduce = useReducedMotionConfig() ?? false
  const still = paused || reduce
  const life = Math.max(300, (transition.duration ?? 1.4) * 1000)
  const [live, setLive] = useState<Star[]>([])
  const seq = useRef(0)
  const resting = RESTING.slice(0, count).map((p, i) => ({ id: i, x: p.x, y: p.y, size: p.s * size, light: i % 3 === 1, dies: Infinity }))

  useEffect(() => {
    if (still) return
    const every = life / count
    const now = performance.now()
    // The resting stars twinkle out one by one while new ones take their place.
    setLive(resting.map((s, i) => ({ ...s, id: seq.current++, outAt: (i * every) / 1000, dies: now + i * every + life / 2 + 100 })))
    const spawn = () => {
      // One new star per interval; each lives for one twinkle, so about `count` stay on screen.
      const t = performance.now()
      const star: Star = { id: seq.current++, x: rand(-6, 106), y: rand(-40, 140), size: rand(0.5, 1) * size, light: Math.random() < 0.35, dies: t + life + 100 }
      setLive((list) => [...list.filter((s) => s.dies > t), star])
    }
    let timer: ReturnType<typeof setInterval> | undefined
    const wait = setTimeout(() => {
      spawn()
      timer = setInterval(spawn, every)
    }, delay)
    return () => {
      clearTimeout(wait)
      clearInterval(timer)
      setLive([])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still, count, size, life, delay])

  const tone = `var(--color-${color})`
  const starStyle = (s: Star): CSSProperties => ({
    left: `${s.x}%`,
    top: `${s.y}%`,
    width: s.size,
    height: s.size,
    color: s.light ? `color-mix(in oklab, ${tone}, white 55%)` : tone,
    filter: `drop-shadow(0 0 ${Math.round(s.size / 4)}px color-mix(in oklab, ${tone} 70%, transparent))`,
  })
  const starClass = 'pointer-events-none absolute -translate-1/2'
  const path = <path d={STAR} fill="currentColor" />

  return (
    <span className={`relative inline-block ${className}`}>
      <span className="relative block text-center">{children}</span>
      {/* Until the twinkling starts (and whenever it stops), the stars rest. */}
      {still || !live.length
        ? resting.map((s) => (
            <svg key={s.id} aria-hidden viewBox="0 0 24 24" className={starClass} style={starStyle(s)}>
              {path}
            </svg>
          ))
        : live.map((s) =>
            s.outAt !== undefined ? (
              <motion.svg
                key={s.id}
                aria-hidden
                viewBox="0 0 24 24"
                className={starClass}
                style={starStyle(s)}
                initial={{ scale: 1, rotate: 0 }}
                animate={{ scale: 0, rotate: 90 }}
                transition={{ ...transition, duration: life / 2000, delay: s.outAt }}
              >
                {path}
              </motion.svg>
            ) : (
              <motion.svg
                key={s.id}
                aria-hidden
                viewBox="0 0 24 24"
                className={starClass}
                style={starStyle(s)}
                // Scale alone hides the star at both ends (an opacity fade here would lag behind it).
                initial={{ scale: 0, rotate: 0 }}
                animate={{ scale: [0, 1, 0], rotate: [0, 90, 180] }}
                transition={transition}
              >
                {path}
              </motion.svg>
            ),
          )}
    </span>
  )
}
