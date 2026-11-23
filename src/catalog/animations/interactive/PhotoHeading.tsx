import { useRef, type PointerEvent } from 'react'
import { motion, useReducedMotionConfig, useSpring, useTransform } from 'motion/react'

export interface PhotoHeadingProps {
  text?: string
  /** The photo seen through the letters. */
  src?: string
  /** How far the photo slides under the letters with the pointer, in px. */
  parallax?: number
  /** Time between one word and the next, in seconds. */
  stagger?: number
  className?: string
}

/**
 * A heading with a photo showing through its letters (background-clip:
 * text). The words rise in one after another and the photo slides under them
 * with the pointer. The heading is real text, so it is read and selectable;
 * with reduced motion the words just appear and the photo stays put.
 */
export function PhotoHeading({
  text = 'Rumo ao horizonte',
  src = '/fotos/viagens/fernando-de-noronha.webp',
  parallax = 24,
  stagger = 0.09,
  className = '',
}: PhotoHeadingProps) {
  const reduce = useReducedMotionConfig() ?? false
  const px = useSpring(50, { stiffness: 80, damping: 20 })
  const py = useSpring(50, { stiffness: 80, damping: 20 })
  const position = useTransform([px, py], ([x, y]) => `${x}% ${y}%`)
  const box = useRef<HTMLHeadingElement>(null)
  const move = (e: PointerEvent<HTMLHeadingElement>) => {
    if (reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    const k = (parallax / Math.max(1, r.width)) * 100
    px.set(50 - ((e.clientX - r.left) / r.width - 0.5) * 2 * k)
    py.set(50 - ((e.clientY - r.top) / r.height - 0.5) * 2 * k)
  }
  return (
    <h2
      ref={box}
      onPointerMove={move}
      onPointerLeave={() => (px.set(50), py.set(50))}
      className={`m-0 flex max-w-3xl flex-wrap justify-center gap-x-4 text-center text-[3rem] leading-[0.95] font-extrabold tracking-tight uppercase sm:text-[4.5rem] ${className}`}
    >
      {text.split(/\s+/).map((word, i) => (
        <span key={i} className="inline-block overflow-hidden pb-1">
          <motion.span
            className="inline-block bg-cover bg-clip-text text-transparent"
            style={{ backgroundImage: `url(${src})`, backgroundSize: '180%', backgroundPosition: position }}
            initial={reduce ? { opacity: 0 } : { y: '110%' }}
            animate={reduce ? { opacity: 1 } : { y: '0%' }}
            transition={{ duration: 0.8, delay: i * stagger, ease: [0.16, 1, 0.3, 1] }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </h2>
  )
}
