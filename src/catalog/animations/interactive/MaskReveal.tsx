import { useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface MaskRevealProps {
  /** Radius of the round window that follows the pointer, in px. */
  radius?: number
  /** How closely the window follows the pointer: low is lazy, high is tight. */
  follow?: number
  /** The scene as first seen (the evening). */
  base?: string
  /** The same scene at another moment (the night), revealed inside the window. */
  reveal?: string
  className?: string
}

/**
 * A photo card with a lens that shows the same place at another moment: the
 * night version of the evening photo (same framing, so the lake and the peaks
 * line up) shows only inside a round window
 * that trails the pointer with a soft lag and swells when the pointer arrives,
 * with a thin ring marking its edge. The window is a clip-path on the top
 * photo and the ring a small absolute circle sized from the same radius, both
 * written straight to the DOM in a frame loop that runs only while they move;
 * nothing is stored in React state. The first photo has its alt text and the card its
 * caption; the reveal is decoration. Without a mouse, or with reduced motion,
 * the second photo shows as a still on the right half.
 */
export function MaskReveal({
  radius = 65,
  follow = 0.14,
  base = '/fotos/premium/lago-alpino.webp',
  reveal = '/fotos/premium/lago-alpino-noite.webp',
  className = '',
}: MaskRevealProps) {
  const reduce = useReducedMotionConfig() ?? false
  const box = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLImageElement>(null)
  const ring = useRef<HTMLSpanElement>(null)
  const s = useRef({ x: 0, y: 0, tx: 0, ty: 0, r: 0, tr: 0, frame: 0 })
  // Read by the frame loop each frame: a loop started before a change of size or follow would
  // otherwise keep the old values, and the ring drifted off the round window.
  const opts = useRef({ radius, follow })
  opts.current = { radius, follow }

  const run = () => {
    const v = s.current
    const { follow: f } = opts.current
    v.x += (v.tx - v.x) * f
    v.y += (v.ty - v.y) * f
    v.r += (v.tr - v.r) * 0.16
    const r = Math.max(0, v.r)
    if (top.current) top.current.style.clipPath = `circle(${r.toFixed(1)}px at ${v.x.toFixed(1)}px ${v.y.toFixed(1)}px)`
    if (ring.current) {
      // The ring is drawn from the same radius and center as the window, in the same frame, so the two always match.
      ring.current.style.width = ring.current.style.height = `${(r * 2).toFixed(1)}px`
      ring.current.style.transform = `translate(${(v.x - r).toFixed(1)}px, ${(v.y - r).toFixed(1)}px)`
      ring.current.style.opacity = v.r > 2 ? '1' : '0'
    }
    const moving = Math.abs(v.tx - v.x) + Math.abs(v.ty - v.y) + Math.abs(v.tr - v.r) > 0.4
    v.frame = moving ? requestAnimationFrame(run) : 0
  }
  const kick = () => {
    if (!s.current.frame) s.current.frame = requestAnimationFrame(run)
  }

  return (
    <div className={`w-[min(440px,100%)] max-w-full rounded-3xl bg-surface-elevated p-2 shadow-xl ring-1 ring-fg/10 ${className}`}>
      <div
        ref={box}
        onPointerMove={(e) => {
          if (reduce || e.pointerType !== 'mouse' || !box.current) return
          const r = box.current.getBoundingClientRect()
          const k = r.width / (box.current.offsetWidth || r.width)
          const v = s.current
          v.tx = (e.clientX - r.left) / k
          v.ty = (e.clientY - r.top) / k
          if (v.tr === 0) {
            v.x = v.tx
            v.y = v.ty
          }
          v.tr = opts.current.radius
          kick()
        }}
        onPointerLeave={() => {
          s.current.tr = 0
          kick()
        }}
        className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted"
      >
        <img src={base} alt="Lago de montanha ao entardecer, com o céu rosado refletido na água" draggable={false} className="absolute inset-0 size-full object-cover" />
        <img
          ref={top}
          src={reveal}
          alt=""
          draggable={false}
          className="pointer-events-none absolute inset-0 size-full object-cover"
          style={{ clipPath: reduce ? 'inset(0 0 0 50%)' : 'circle(0px at 50% 50%)' }}
        />
        <span
          ref={ring}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 size-0 rounded-full border border-white/80 opacity-0 shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_8px_30px_rgb(0_0_0/0.35)] will-change-transform"
        />
        <span className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-xs font-medium text-white ring-1 ring-white/20">
          <span aria-hidden className="size-1.5 rounded-full bg-amber-300" /> Entardecer
        </span>
        <span className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-xs font-medium text-white ring-1 ring-white/20">
          Passe o mouse para ver a noite <span aria-hidden className="size-1.5 rounded-full bg-indigo-300" />
        </span>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/25 to-transparent px-4 pt-10 pb-4 text-white">
          <p className="m-0 text-md font-semibold tracking-tight">O mesmo lago, em dois momentos</p>
          <p className="m-0 mt-0.5 text-xs text-white/75">A lente mostra como ele fica depois que o sol se vai, com as estrelas.</p>
        </div>
      </div>
    </div>
  )
}
