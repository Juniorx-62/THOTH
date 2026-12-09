import { useRef, type PointerEvent } from 'react'
import { motion, useReducedMotionConfig, useSpring } from 'motion/react'

export interface DepthTextProps {
  text?: string
  /** Number of stacked copies that form the extrusion. */
  layers?: number
  /** Space between layers, in px. */
  depth?: number
  /** Largest tilt toward the pointer, in degrees. */
  tilt?: number
  className?: string
}

/**
 * Extruded type: copies of the word stacked behind it in 3D, fading into the
 * primary colour toward the back, and the whole block tilts toward the
 * pointer on a spring. Only the front copy is read by screen readers. With
 * reduced motion the block keeps a fixed angle.
 */
export function DepthText({
  text = 'Relevo',
  layers = 14,
  depth = 2,
  tilt = 18,
  className = '',
}: DepthTextProps) {
  const reduce = useReducedMotionConfig() ?? false
  const rx = useSpring(10, { stiffness: 160, damping: 18 })
  const ry = useSpring(-14, { stiffness: 160, damping: 18 })
  const box = useRef<HTMLDivElement>(null)

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 2 * tilt)
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 2 * tilt)
  }
  const leave = () => {
    rx.set(10)
    ry.set(-14)
  }

  return (
    <div ref={box} onPointerMove={move} onPointerLeave={leave} className={`grid place-items-center px-8 py-10 [perspective:900px] ${className}`}>
      <motion.p style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }} className="relative m-0 text-5xl font-semibold sm:text-7xl tracking-tight">
        {Array.from({ length: layers }, (_, i) => (
          <span
            key={i}
            aria-hidden
            className="absolute inset-0 text-primary"
            style={{ transform: `translateZ(${-(i + 1) * depth}px)`, opacity: 0.9 - (i / layers) * 0.75 }}
          >
            {text}
          </span>
        ))}
        <span className="relative text-fg">{text}</span>
      </motion.p>
    </div>
  )
}
