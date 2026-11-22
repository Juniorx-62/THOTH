import { useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface MaskRevealProps {
  /** Radius of the round window that follows the pointer, in px. */
  radius?: number
  /** How closely the window follows the pointer: low is lazy, high is tight. */
  follow?: number
  /** The picture seen first. */
  base?: string
  /** The picture revealed inside the window. */
  reveal?: string
  className?: string
}

/**
 * Two photos stacked: the second shows only inside a round window that trails
 * the pointer with a soft lag and swells when the pointer arrives. The window
 * is a clip-path on the top photo written straight to the DOM in a frame loop
 * that runs only while the window is moving; nothing is stored in React state
 * and no layout property changes. The photos carry their own alt text for the
 * first picture; the reveal is decoration. Without a mouse, or with reduced
 * motion, the second photo is shown whole next to the first as a still.
 */
export function MaskReveal({
  radius = 90,
  follow = 0.14,
  base = '/fotos/viagens/lencois-maranhenses.webp',
  reveal = '/fotos/viagens/fernando-de-noronha.webp',
  className = '',
}: MaskRevealProps) {
  const reduce = useReducedMotionConfig() ?? false
  const box = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLImageElement>(null)
  const s = useRef({ x: 0, y: 0, tx: 0, ty: 0, r: 0, tr: 0, frame: 0 })

  const run = () => {
    const v = s.current
    v.x += (v.tx - v.x) * follow
    v.y += (v.ty - v.y) * follow
    v.r += (v.tr - v.r) * 0.16
    if (top.current) top.current.style.clipPath = `circle(${Math.max(0, v.r).toFixed(1)}px at ${v.x.toFixed(1)}px ${v.y.toFixed(1)}px)`
    const moving = Math.abs(v.tx - v.x) + Math.abs(v.ty - v.y) + Math.abs(v.tr - v.r) > 0.4
    v.frame = moving ? requestAnimationFrame(run) : 0
  }
  const kick = () => {
    if (!s.current.frame) s.current.frame = requestAnimationFrame(run)
  }

  return (
    <div
      ref={box}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse' || !box.current) return
        const r = box.current.getBoundingClientRect()
        const v = s.current
        v.tx = e.clientX - r.left
        v.ty = e.clientY - r.top
        if (v.tr === 0) {
          v.x = v.tx
          v.y = v.ty
        }
        v.tr = radius
        kick()
      }}
      onPointerLeave={() => {
        s.current.tr = 0
        kick()
      }}
      className={`relative aspect-[4/3] w-[min(420px,100%)] max-w-full overflow-hidden rounded-2xl border border-border-strong bg-muted shadow-lg ${className}`}
    >
      <img src={base} alt="Dunas e lagoas dos Lençóis Maranhenses" draggable={false} className="absolute inset-0 size-full object-cover" />
      <img
        ref={top}
        src={reveal}
        alt=""
        draggable={false}
        className="pointer-events-none absolute inset-0 size-full object-cover"
        style={{ clipPath: reduce ? 'inset(0 0 0 50%)' : 'circle(0px at 50% 50%)' }}
      />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/60 to-transparent p-4 text-sm font-medium text-white">
        Passe o mouse: Noronha aparece dentro da lente
      </span>
    </div>
  )
}
