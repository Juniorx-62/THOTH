import type { PointerEvent } from 'react'
import { motion, useMotionTemplate, useMotionValue, useReducedMotionConfig, useSpring, useTransform } from 'motion/react'

/** Rainbow bands of the foil. The layer is three times the card, so it can slide across it. */
const FOIL =
  'repeating-linear-gradient(115deg, hsl(355 85% 66%) 0%, hsl(40 90% 62%) 7%, hsl(95 75% 58%) 14%, hsl(175 80% 56%) 21%, hsl(220 85% 66%) 28%, hsl(285 80% 68%) 35%, hsl(355 85% 66%) 42%)'
/** Fine diagonal lines: the printed texture of a foil card. */
const LINES = 'repeating-linear-gradient(-45deg, rgb(255 255 255 / 0.12) 0 1px, transparent 1px 5px)'
/** The foil only shows in a diagonal band that sweeps across the card, against the pointer (like a reflection). */
const BAND = 'linear-gradient(115deg, transparent 38%, #000 47%, #000 53%, transparent 62%)'

const follow = { stiffness: 170, damping: 18, mass: 0.6 }
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

export interface HoloCardProps {
  /** Card art: a portrait photo (about 3:4). */
  image?: string
  /** Text alternative for the photo. */
  alt?: string
  title?: string
  caption?: string
  /** Largest tilt, in degrees. */
  maxTilt?: number
  /** Strength of the rainbow foil, 0 to 1. */
  foil?: number
  /** Strength of the glare under the pointer, 0 to 1. */
  glare?: number
  className?: string
}

/**
 * Collectible card with a holographic foil. It tilts toward the pointer, the
 * rainbow sheen slides across the art and a glare follows the light. Pointer
 * moves only write motion values, so React never re-renders while you move.
 * Touch: drag a finger sideways over the card (vertical swipes still scroll).
 */
export function HoloCard({
  image = '/kit/assets/fotos/canyon-estrelas-v.jpg',
  alt = 'Cânion iluminado por um céu cheio de estrelas',
  title = 'Cânion sob as estrelas',
  caption = 'Holográfico · 07/12',
  maxTilt = 14,
  foil = 0.5,
  glare = 0.5,
  className = '',
}: HoloCardProps) {
  // Reduced motion: the card stays flat and only the light changes.
  const reduce = useReducedMotionConfig() ?? false
  const tilt = reduce ? 0 : maxTilt

  // Pointer over the card from 0 to 1 (0.5 is the centre) and how lit the card is.
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const hover = useMotionValue(0)
  const x = useSpring(px, follow)
  const y = useSpring(py, follow)
  const light = useSpring(hover, { stiffness: 120, damping: 20 })

  const rotateX = useTransform(y, (v) => (0.5 - v) * 2 * tilt)
  const rotateY = useTransform(x, (v) => (v - 0.5) * 2 * tilt)
  // The rainbow slides against the pointer inside a band that follows it; the glare sits right under it.
  const foilX = useTransform(x, (v) => 100 - v * 100)
  const foilY = useTransform(y, (v) => 100 - v * 100)
  const foilPosition = useMotionTemplate`0 0, ${foilX}% ${foilY}%`
  const glareX = useTransform(x, (v) => v * 100)
  const glareY = useTransform(y, (v) => v * 100)
  const bandPosition = useMotionTemplate`${glareX}% ${glareY}%`
  const foilOpacity = useTransform(light, (v) => foil * (0.3 + 0.7 * v))
  const glareImage = useMotionTemplate`radial-gradient(farthest-corner circle at ${glareX}% ${glareY}%, rgb(255 255 255 / 0.8), rgb(255 255 255 / 0.18) 30%, transparent 65%)`
  const glareOpacity = useTransform(light, (v) => glare * v)
  // The shadow falls away from the light.
  const shadowX = useTransform(x, (v) => (0.5 - v) * 2 * tilt)
  const shadowY = useTransform(y, (v) => (0.5 - v) * tilt)

  const track = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    px.set(clamp01((e.clientX - r.left) / r.width))
    py.set(clamp01((e.clientY - r.top) / r.height))
    hover.set(1)
  }
  const reset = () => {
    px.set(0.5)
    py.set(0.5)
    hover.set(0)
  }

  return (
    <div
      onPointerMove={track}
      onPointerDown={track}
      onPointerUp={(e) => e.pointerType !== 'mouse' && reset()}
      onPointerLeave={reset}
      onPointerCancel={reset}
      className={`relative w-40 touch-pan-y [perspective:800px] ${className}`}
    >
      <motion.div aria-hidden style={{ x: shadowX, y: shadowY }} className="absolute inset-x-4 -bottom-3 h-8 rounded-full bg-black/45 blur-xl" />
      <motion.figure style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }} className="relative aspect-[5/7] w-full rounded-2xl">
        <div className="absolute inset-0 overflow-hidden rounded-[inherit] bg-muted shadow-lg ring-1 ring-white/15">
          <img src={image} alt={alt} draggable={false} className="size-full object-cover select-none" />
          <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/15 to-transparent" />
          <motion.div
            aria-hidden
            className="absolute inset-0 mix-blend-color-dodge"
            style={{
              backgroundImage: `${LINES}, ${FOIL}`,
              backgroundSize: '100% 100%, 300% 300%',
              backgroundPosition: foilPosition,
              maskImage: BAND,
              maskSize: '260% 260%',
              maskPosition: bandPosition,
              opacity: foilOpacity,
            }}
          />
          <motion.div aria-hidden className="absolute inset-0 mix-blend-overlay" style={{ backgroundImage: glareImage, opacity: glareOpacity }} />
        </div>
        {/* Raised 32 px off the art: it floats above the photo when the card tilts. */}
        <figcaption style={{ transform: 'translateZ(32px)' }} className="absolute inset-x-3 bottom-3 flex flex-col gap-0.5 text-white">
          <span className="font-mono text-3xs tracking-wide text-white/75 uppercase">{caption}</span>
          <span className="text-md leading-tight font-semibold tracking-tight">{title}</span>
        </figcaption>
      </motion.figure>
    </div>
  )
}
