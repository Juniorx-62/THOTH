import { useRef } from 'react'
import { motion, useAnimationFrame, useMotionValue, useReducedMotionConfig, useScroll, useSpring, useTransform, useVelocity, type MotionValue } from 'motion/react'

export interface VelocityMarqueeProps {
  /** One phrase per row; rows alternate direction. */
  rows?: string[]
  /** Pace at rest, in % of a phrase per second. */
  speed?: number
  /** How much a fast scroll speeds the rows up. */
  boost?: number
  className?: string
}

/**
 * Rows of text that run sideways on their own and speed up with the scroll,
 * then ease back to their pace; scrolling the other way turns them around.
 * The scroll is this box's own (useScroll with a container); for the page's
 * scroll, drop the container. With reduced motion the rows stand still.
 */
export function VelocityMarquee({
  rows = ['Rolagem com ritmo ✦', 'Mais rápido quando você rola ✦'],
  speed = 6,
  boost = 4,
  className = '',
}: VelocityMarqueeProps) {
  const box = useRef<HTMLDivElement>(null)
  const { scrollY } = useScroll({ container: box })
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const factor = useTransform(velocity, [-1000, 0, 1000], [-boost, 0, boost], { clamp: false })
  return (
    <div
      ref={box}
      tabIndex={0}
      aria-label="Faixas de texto com rolagem. Role para acelerar."
      className={`h-56 w-[min(560px,100%)] max-w-full overflow-y-auto rounded-2xl border border-border-strong bg-surface outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <div className="h-[400%]">
        <div className="sticky top-0 flex h-56 flex-col justify-center gap-3 overflow-hidden">
          {rows.map((row, i) => (
            <Row key={i} text={row} speed={speed * (i % 2 ? -1 : 1)} factor={factor} />
          ))}
        </div>
      </div>
    </div>
  )
}

function Row({ text, speed, factor }: { text: string; speed: number; factor: MotionValue<number> }) {
  const reduce = useReducedMotionConfig() ?? false
  const x = useMotionValue(0)
  const direction = useRef(1)
  useAnimationFrame((_, delta) => {
    if (reduce) return
    const f = factor.get()
    if (f < 0) direction.current = -1
    else if (f > 0) direction.current = 1
    const move = speed * direction.current * (1 + Math.abs(f)) * (delta / 1000)
    // One phrase is 25% of the strip (four copies): wrap within it.
    x.set((((x.get() - move) % 25) - 25) % 25)
  })
  const translate = useTransform(x, (v) => `${v}%`)
  return (
    <p className="m-0 overflow-hidden whitespace-nowrap">
      <span className="sr-only">{text}</span>
      <motion.span aria-hidden style={{ x: translate }} className="inline-block text-3xl font-semibold tracking-tight text-fg">
        {Array.from({ length: 4 }, (_, k) => (
          <span key={k} className="pr-6">
            {text}
          </span>
        ))}
      </motion.span>
    </p>
  )
}
