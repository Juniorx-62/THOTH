import { useCallback, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { motion, useReducedMotionConfig } from 'motion/react'

export interface TrailImage {
  src: string
  alt?: string
}

export interface ImageTrailProps {
  /** Photos dropped along the pointer's path, in turn. */
  images: TrailImage[]
  /** What sits over the trail, usually a title. */
  children?: ReactNode
  /** Milliseconds between two photos while the pointer moves. */
  interval?: number
  /** Side of each photo, in px. */
  size?: number
  /** Each photo turns up to this many degrees either way. */
  rotation?: number
  /** Newer photos on top (false: under the older ones). */
  newOnTop?: boolean
  className?: string
}

interface Drop {
  id: number
  x: number
  y: number
  rotate: number
  image: TrailImage
}

/**
 * Photos that pop up along the pointer's path and shrink away: while the
 * mouse (or a finger) moves over the area, a new photo lands every
 * `interval` ms, slightly turned, grows a little and disappears in about
 * half a second. The photos are decoration; the content on top stays
 * readable and clickable.
 */
export function ImageTrail({
  images,
  children,
  interval = 100,
  size = 96,
  rotation = 15,
  newOnTop = true,
  className = '',
}: ImageTrailProps) {
  const still = useReducedMotionConfig() ?? false
  const [drops, setDrops] = useState<Drop[]>([])
  const last = useRef(0)
  const next = useRef(0)
  const ids = useRef(0)

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (still || !images.length) return
    const now = performance.now()
    if (now - last.current < interval) return
    last.current = now
    const box = e.currentTarget.getBoundingClientRect()
    const drop: Drop = {
      id: ids.current++,
      x: e.clientX - box.left,
      y: e.clientY - box.top,
      rotate: (Math.random() - 0.5) * rotation * 2,
      image: images[next.current % images.length],
    }
    next.current++
    setDrops((list) => (newOnTop ? [...list, drop] : [drop, ...list]))
  }

  const remove = useCallback((id: number) => setDrops((list) => list.filter((d) => d.id !== id)), [])

  return (
    <div onPointerMove={onPointerMove} className={`relative isolate touch-pan-y overflow-hidden ${className}`}>
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
        {drops.map((d) => (
          <motion.div
            key={d.id}
            className="absolute overflow-hidden rounded-lg shadow-md"
            style={{ left: d.x, top: d.y, width: size, height: size, x: '-50%', y: '-50%', rotate: d.rotate }}
            initial={{ scale: 1 }}
            // Grows to 1.2 in 0.1 s, then shrinks to nothing in 0.5 s.
            animate={{ scale: [1, 1.2, 0] }}
            transition={{ duration: 0.6, times: [0, 1 / 6, 1], ease: ['circOut', 'circIn'] }}
            onAnimationComplete={() => remove(d.id)}
          >
            <img src={d.image.src} alt="" draggable={false} className="size-full object-cover" />
          </motion.div>
        ))}
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  )
}
