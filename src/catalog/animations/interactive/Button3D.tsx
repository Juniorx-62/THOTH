import { useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { motion, useReducedMotionConfig, type Transition } from 'motion/react'

export interface Button3DProps {
  children?: ReactNode
  /** Height of the button's side, in px. */
  depth?: number
  /** Colour token: primary, accent or secondary. */
  tone?: 'primary' | 'accent' | 'secondary'
  /** Lean toward the spot where it is pressed. */
  tilt?: boolean
  /** How the face springs back up when released. */
  transition?: Transition
  onPress?: () => void
  className?: string
}

/** Largest lean when pressed off-centre, in degrees. */
const LEAN = 9

/**
 * A button with a visible side, like a keyboard key. It rises a little under
 * the mouse, sinks when pressed (leaning toward the spot you press) and springs
 * back when released. Space and Enter press it too.
 */
export function Button3D({
  children = 'Adicionar ao carrinho',
  depth = 6,
  tone = 'primary',
  tilt = true,
  transition = { type: 'spring', duration: 0.35, bounce: 0.5 },
  onPress,
  className = '',
}: Button3DProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [hover, setHover] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [lean, setLean] = useState({ x: 0, y: 0 })

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    if (tilt && !reduce) {
      const r = e.currentTarget.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      // The side you press goes down: pressing the right edge turns the face to the right.
      setLean({ x: py * -2 * LEAN, y: px * 2 * LEAN })
    }
    setPressed(true)
  }
  const up = () => {
    setPressed(false)
    setLean({ x: 0, y: 0 })
  }
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) setPressed(true)
  }

  // Resting, raised under the mouse, or pushed almost flat.
  const rise = pressed ? 1 : hover && !reduce ? depth * 1.5 : depth
  const face = { y: -rise, rotateX: pressed ? lean.x : 0, rotateY: pressed ? lean.y : 0 }
  const timing: Transition = reduce ? { duration: 0 } : pressed ? { duration: 0.06, ease: 'easeOut' } : transition

  return (
    <button
      type="button"
      onClick={onPress}
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
      onPointerLeave={() => {
        setHover(false)
        up()
      }}
      onKeyDown={onKeyDown}
      onKeyUp={up}
      onBlur={up}
      className={`group relative rounded-xl outline-none select-none touch-manipulation [perspective:600px] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-ring ${className}`}
      style={{ '--tone': `var(--color-${tone})`, '--tone-fg': `var(--color-${tone}-fg)`, marginTop: depth * 1.5 } as CSSProperties}
    >
      {/* Shadow on the floor: wider and softer while the button is up. */}
      <motion.span
        aria-hidden
        initial={false}
        animate={{ y: pressed ? 1 : rise * 0.5 + 2, opacity: pressed ? 0.35 : 0.5 }}
        transition={timing}
        className="absolute inset-0 rounded-xl bg-black blur-sm"
      />
      {/* The side: a darker band under the face. */}
      <span aria-hidden className="absolute inset-0 rounded-xl" style={{ background: 'color-mix(in oklab, var(--tone) 58%, black)' }} />
      <motion.span
        initial={false}
        animate={face}
        transition={timing}
        className="relative block overflow-hidden rounded-xl px-6 py-3 text-sm font-semibold"
        style={{ background: 'var(--tone)', color: 'var(--tone-fg)' }}
      >
        {/* A soft highlight along the top edge of the face. */}
        <span aria-hidden className="absolute inset-0 bg-linear-to-b from-white/20 to-transparent to-60%" />
        <span className="relative">{children}</span>
      </motion.span>
    </button>
  )
}
