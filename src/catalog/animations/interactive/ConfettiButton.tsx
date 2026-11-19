import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { PartyIcon } from '@hugeicons/core-free-icons'

export interface ConfettiButtonProps {
  children?: ReactNode
  /** Read out (and shown) after the click. */
  message?: string
  /** Pieces per click. */
  count?: number
  /** Width of the fan the pieces leave in, in degrees. */
  spread?: number
  /** How high the pieces jump, in px. */
  height?: number
  /** Flight of each piece, in ms. */
  duration?: number
  delay?: number
  /** CSS easing of the flight (linear keeps the physics as computed). */
  easing?: string
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void
  className?: string
}

/** Piece colours (theme tokens). */
const COLORS = ['primary', 'accent', 'success', 'info', 'error', 'primary-emphasis']
/** Gravity, in px/s². */
const GRAVITY = 1000

const rand = (min: number, max: number) => min + Math.random() * (max - min)

/** Launch speed that reaches `height` px against gravity `g` with linear air drag `k` (1/s). */
function launchSpeed(height: number, g: number, k: number) {
  let lo = 0
  let hi = 8000
  for (let i = 0; i < 24; i++) {
    const v = (lo + hi) / 2
    const peak = v / k - (g / (k * k)) * Math.log(1 + (k * v) / g)
    if (peak < height) lo = v
    else hi = v
  }
  return lo
}

/** One paper piece: a ballistic arc with drag, spin, flutter and sway, sampled into 17 keyframes, fading at the end. */
function pieceFrames(spread: number, height: number, duration: number): Keyframe[] {
  const k = rand(2.2, 3.2)
  const T = duration / 1000
  const angle = (Math.random() - 0.5) * ((spread * Math.PI) / 180)
  const speed = launchSpeed(height * rand(0.6, 1.05), GRAVITY, k) / Math.max(0.35, Math.cos(angle))
  let vx = Math.sin(angle) * speed
  let vy = -Math.cos(angle) * speed
  const spin = rand(-450, 450)
  const flip = rand(6, 16)
  const wobble = rand(4, 12)
  const phase = rand(0, Math.PI * 2)
  const steps = 16
  const sub = 4
  const h = T / (steps * sub)
  let x = 0
  let y = 0
  const frames: Keyframe[] = [{ transform: 'translate(0px, 0px) rotate(0deg) scaleY(1)', opacity: 1 }]
  for (let s = 1; s <= steps; s++) {
    for (let i = 0; i < sub; i++) {
      vx -= vx * k * h
      vy += (GRAVITY - vy * k) * h
      x += vx * h
      y += vy * h
    }
    const t = (s / steps) * T
    const sway = Math.sin(phase + t * 5) * wobble * (s / steps)
    frames.push({
      transform: `translate(${(x + sway).toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(spin * t).toFixed(0)}deg) scaleY(${Math.cos(flip * t).toFixed(2)})`,
      opacity: s / steps < 0.7 ? 1 : +(1 - (s / steps - 0.7) / 0.3).toFixed(2),
    })
  }
  return frames
}

/**
 * A button that throws confetti: paper pieces jump out of it, spin and fall
 * with gravity. No libraries: throwaway DOM pieces animated with the browser's
 * Web Animations API, so React never re-renders per frame. With reduced
 * motion there is no confetti, only the message.
 */
export function ConfettiButton({
  children = 'Finalizar cadastro',
  message = 'Tudo certo! Seu cadastro foi concluído.',
  count = 56,
  spread = 90,
  height = 110,
  duration = 1600,
  delay = 0,
  easing = 'linear',
  onClick,
  className = '',
}: ConfettiButtonProps) {
  const layer = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotionConfig() ?? false
  const [done, setDone] = useState(0)

  // The message clears after a while, so the next click announces it again.
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setDone(0), 2600)
    return () => clearTimeout(t)
  }, [done])
  useEffect(() => () => layer.current?.replaceChildren(), [])

  const burst = (e: MouseEvent<HTMLButtonElement>) => {
    onClick?.(e)
    setDone((n) => n + 1)
    const box = layer.current
    if (!box || reduce) return
    const btn = e.currentTarget
    const x = btn.offsetLeft + btn.offsetWidth / 2
    const y = btn.offsetTop + 6
    for (let i = 0; i < count; i++) {
      // Three shapes: strips, squares and dots.
      const shape = i % 3
      const w = shape === 2 ? 6 : 8
      const h = shape === 0 ? 4 : 6
      const piece = document.createElement('span')
      piece.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px;border-radius:${shape === 2 ? '50%' : '1.5px'};background:var(--color-${COLORS[i % COLORS.length]});pointer-events:none;will-change:transform,opacity`
      box.append(piece)
      piece
        // A little jitter on the start keeps the burst from looking like one block.
        .animate(pieceFrames(spread, height, duration), { duration, delay: delay + rand(0, 60), easing, fill: 'both' })
        .finished.then(
          () => piece.remove(),
          () => piece.remove(),
        )
    }
  }

  return (
    <div className={`relative flex h-56 w-[min(360px,90vw)] max-w-full flex-col items-center justify-end gap-3 overflow-hidden pb-10 ${className}`}>
      <button
        type="button"
        onClick={burst}
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-fg shadow-md transition-transform active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <HugeiconsIcon icon={PartyIcon} className="size-4" aria-hidden />
        {children}
      </button>
      <p role="status" className="h-5 text-sm text-fg-muted">
        {done ? message : ''}
      </p>
      <div ref={layer} aria-hidden className="pointer-events-none absolute inset-0 z-10" />
    </div>
  )
}
