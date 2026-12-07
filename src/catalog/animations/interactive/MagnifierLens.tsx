import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { motion, useMotionValue, useReducedMotionConfig, useSpring } from 'motion/react'

export interface MagnifierLensProps {
  image?: string
  /** Larger file for the lens (optional; the same image works up to about 3×). */
  zoomImage?: string
  alt?: string
  /** Magnification, e.g. 2.5 for 250 %. */
  zoom?: number
  /** Lens diameter, in px. */
  size?: number
  shape?: 'circle' | 'square'
  className?: string
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/**
 * A lens that magnifies the photo under the pointer. Mouse: just hover.
 * Touch: tap to open the lens where you touched, drag it around, tap again to
 * close (while it is closed, swipes still scroll the page). Keyboard: focus the
 * photo and move the lens with the arrow keys; Esc closes it.
 */
export function MagnifierLens({
  image = '/kit/assets/fotos/baloes.jpg',
  zoomImage,
  alt = 'Balões coloridos sobre os vales da Capadócia ao amanhecer',
  zoom = 2.5,
  size = 120,
  shape = 'circle',
  className = '',
}: MagnifierLensProps) {
  const reduce = useReducedMotionConfig() ?? false
  const frame = useRef<HTMLDivElement>(null)
  const lens = useRef<HTMLDivElement>(null)
  const spot = useRef({ x: 0.5, y: 0.5 }) // lens centre, 0 to 1 over the photo
  const touch = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null)
  const [open, setOpen] = useState(false)
  /** Touch screens: the lens stays open between taps. */
  const [pinned, setPinned] = useState(false)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const shown = useSpring(0, { stiffness: 380, damping: 30 })
  // Reduced motion: the lens starts at full size and never grows (only its opacity changes).
  const scale = useSpring(reduce ? 1 : 0.6, { stiffness: 380, damping: 26 })

  /** Put the lens at `spot` (fractions of the photo). Writes styles only: no React render. */
  const place = (fx: number, fy: number) => {
    const el = frame.current
    const glass = lens.current
    if (!el || !glass) return
    const w = el.clientWidth
    const h = el.clientHeight
    spot.current = { x: clamp(fx, 0, 1), y: clamp(fy, 0, 1) }
    const cx = spot.current.x * w
    const cy = spot.current.y * h
    x.set(cx - size / 2)
    y.set(cy - size / 2)
    glass.style.backgroundSize = `${w * zoom}px ${h * zoom}px`
    glass.style.backgroundPosition = `${size / 2 - cx * zoom}px ${size / 2 - cy * zoom}px`
  }
  const fromEvent = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { fx: (e.clientX - r.left) / r.width, fy: (e.clientY - r.top) / r.height }
  }

  useEffect(() => {
    shown.set(open ? 1 : 0)
    if (reduce) scale.jump(1)
    else scale.set(open ? 1 : 0.6)
  }, [open, reduce, shown, scale])
  // New zoom or size: redraw the lens where it is.
  useEffect(() => place(spot.current.x, spot.current.y))

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const t = touch.current
    if (t && t.id === e.pointerId) {
      if (Math.hypot(e.clientX - t.x, e.clientY - t.y) > 6) t.moved = true
      if (!pinned) return
    } else if (e.pointerType === 'touch') return
    const { fx, fy } = fromEvent(e)
    place(fx, fy)
    if (e.pointerType !== 'touch' && !open) setOpen(true)
  }
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'touch') return
    touch.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }
    if (pinned) {
      const { fx, fy } = fromEvent(e)
      place(fx, fy)
    }
  }
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const t = touch.current
    if (!t || t.id !== e.pointerId) return
    touch.current = null
    if (t.moved) return
    // A tap opens the lens there, or closes it.
    if (pinned) {
      setPinned(false)
      setOpen(false)
    } else {
      const { fx, fy } = fromEvent(e)
      place(fx, fy)
      setPinned(true)
      setOpen(true)
    }
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = 0.06
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    if (e.key === 'Escape' && open) {
      e.stopPropagation()
      setOpen(false)
      return
    }
    const move = moves[e.key]
    if (!move) return
    e.preventDefault()
    place(spot.current.x + move[0], spot.current.y + move[1])
    setOpen(true)
  }

  const round = shape === 'circle' ? 'rounded-full' : 'rounded-2xl'
  return (
    <div className={`w-[min(300px,90vw)] max-w-full ${className}`}>
      <div
        ref={frame}
        role="group"
        tabIndex={0}
        aria-label="Foto com lupa. Use as setas para mover a lupa e Esc para fechar."
        onPointerMove={onPointerMove}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (touch.current = null)}
        onPointerLeave={(e) => e.pointerType !== 'touch' && setOpen(false)}
        onFocus={(e) => {
          if (!e.currentTarget.matches(':focus-visible')) return
          place(spot.current.x, spot.current.y)
          setOpen(true)
        }}
        onBlur={() => {
          setOpen(false)
          setPinned(false)
        }}
        onKeyDown={onKeyDown}
        className={`relative aspect-[3/2] w-full rounded-2xl bg-muted shadow-lg ring-1 ring-black/10 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring ${
          pinned ? 'touch-none' : 'touch-pan-y'
        } ${open ? 'cursor-none' : 'cursor-zoom-in'}`}
      >
        <img src={image} alt={alt} draggable={false} className="size-full rounded-[inherit] object-cover" />
        <motion.div
          ref={lens}
          aria-hidden
          className={`pointer-events-none absolute top-0 left-0 bg-no-repeat shadow-xl ring-2 ring-white/85 ${round}`}
          style={{ width: size, height: size, x, y, opacity: shown, scale, backgroundImage: `url(${zoomImage ?? image})`, backgroundColor: 'var(--color-muted)' }}
        >
          {/* Glass: a soft highlight in the upper left. */}
          <span className={`absolute inset-0 bg-linear-to-br from-white/25 via-transparent to-transparent ${round}`} />
        </motion.div>
      </div>
      <p className="mt-2 text-center text-xs text-fg-muted">
        <span className="pointer-coarse:hidden">Passe o mouse na foto para ver os detalhes</span>
        <span className="hidden pointer-coarse:inline">Toque na foto para abrir a lupa e arraste</span>
      </p>
    </div>
  )
}
