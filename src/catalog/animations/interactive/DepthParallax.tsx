import type { PointerEvent } from 'react'
import { motion, useMotionValue, useReducedMotionConfig, useSpring, useTransform, type MotionValue } from 'motion/react'

const follow = { stiffness: 120, damping: 20, mass: 0.7 }
const clamp = (v: number) => Math.min(1, Math.max(-1, v))

/** Offset of one layer in px: positive moves against the pointer, negative with it. */
function useLayer(x: MotionValue<number>, y: MotionValue<number>, amount: number) {
  return { x: useTransform(x, (v) => -v * amount), y: useTransform(y, (v) => -v * amount) }
}

export interface DepthParallaxProps {
  /** Landscape photo for the far layer (3:2 or wider). */
  image?: string
  alt?: string
  /** Small photo pinned in the middle layer. */
  inset?: string
  insetAlt?: string
  /** How far the front layer travels, in px. */
  depth?: number
  /** Tilt of the whole scene, in degrees. */
  tilt?: number
  className?: string
}

/**
 * A scene in layers that follows the pointer: the photo far away moves a
 * little, the cards in the middle more, the title in front the most. The
 * difference in speed is what reads as depth. Touch: drag a finger sideways.
 */
export function DepthParallax({
  image = '/kit/assets/fotos/baloes.jpg',
  alt = 'Balões coloridos sobre os vales da Capadócia ao amanhecer',
  inset = '/kit/assets/fotos/canyon-estrelas-p.jpg',
  insetAlt = 'Vale sob um céu estrelado',
  depth = 14,
  tilt = 5,
  className = '',
}: DepthParallaxProps) {
  // Reduced motion: a still picture.
  const reduce = useReducedMotionConfig() ?? false
  const amount = reduce ? 0 : depth
  const angle = reduce ? 0 : tilt

  // Pointer from -1 to 1 on each axis (0 is the centre).
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const x = useSpring(px, follow)
  const y = useSpring(py, follow)

  // The scene turns around its middle: the far layer drifts with the pointer and the near
  // ones against it, so the layers separate a lot while none of them travels far.
  const far = useLayer(x, y, amount * -0.6)
  const middle = useLayer(x, y, amount * 0.25)
  const pinned = useLayer(x, y, amount * 0.6)
  const near = useLayer(x, y, amount)
  const rotateX = useTransform(y, (v) => -v * angle)
  const rotateY = useTransform(x, (v) => v * angle)

  const track = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    px.set(clamp(((e.clientX - r.left) / r.width) * 2 - 1))
    py.set(clamp(((e.clientY - r.top) / r.height) * 2 - 1))
  }
  const reset = () => {
    px.set(0)
    py.set(0)
  }

  return (
    <div
      onPointerMove={track}
      onPointerDown={track}
      onPointerUp={(e) => e.pointerType !== 'mouse' && reset()}
      onPointerLeave={reset}
      onPointerCancel={reset}
      className={`w-[min(360px,90vw)] max-w-full touch-pan-y [perspective:1000px] ${className}`}
    >
      <motion.section
        aria-label="Viagem para a Capadócia"
        style={{ rotateX, rotateY }}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-muted shadow-xl ring-1 ring-black/10"
      >
        {/* Far: the photo, a bit larger than the frame so its edges never show. */}
        <motion.img
          src={image}
          alt={alt}
          draggable={false}
          style={far}
          className="absolute -top-[7%] -left-[7%] size-[114%] max-w-none object-cover select-none"
        />
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-black/5" />

        {/* Middle: a tag and a pinned photo. */}
        <motion.span
          style={middle}
          className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 text-2xs font-medium text-white ring-1 ring-white/20 backdrop-blur-sm"
        >
          <span aria-hidden className="size-1.5 rounded-full bg-accent" />
          Capadócia · Turquia
        </motion.span>
        <motion.figure style={pinned} className="absolute top-4 right-4 w-[30%] rotate-6 rounded-sm bg-white p-1 pb-3 shadow-lg">
          <img src={inset} alt={insetAlt} draggable={false} className="aspect-[4/3] w-full rounded-xs object-cover select-none" />
          <figcaption className="mt-1 text-center font-mono text-3xs text-black/60">noite 2</figcaption>
        </motion.figure>

        {/* Near: the title and the call to action. */}
        <motion.div style={near} className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5 text-white">
            <p className="text-lg leading-tight font-semibold tracking-tight">Voe sobre a Capadócia</p>
            <p className="text-xs text-white/75">5 dias · R$ 4.890,00</p>
          </div>
          <a
            href="#roteiro"
            onClick={(e) => e.preventDefault()}
            className="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-black shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Ver roteiro
          </a>
        </motion.div>
      </motion.section>
    </div>
  )
}
