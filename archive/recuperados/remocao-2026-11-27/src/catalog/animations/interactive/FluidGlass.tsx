import { useId, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface FluidGlassProps {
  /** Size of the lens, in px. */
  size?: number
  /** How strongly the lens bends what is under it, in px. */
  refraction?: number
  className?: string
}

/**
 * A lens of liquid glass that glides after the pointer over a page of text,
 * magnifying and bending whatever is under it. The lens is a circle with a
 * backdrop filter (blur plus an SVG displacement for the refraction, which
 * Chromium browsers draw; others get the plain magnifying blur) and a thin
 * bright edge. It sits over real, selectable text and never takes the pointer.
 * It is absent on touch screens and with reduced motion.
 */
export function FluidGlass({
  size = 120,
  refraction = 24,
  className = '',
}: FluidGlassProps) {
  const reduce = useReducedMotionConfig() ?? false
  const id = useId().replace(/:/g, '')
  const box = useRef<HTMLDivElement>(null)
  const lens = useRef<HTMLSpanElement>(null)
  const live = useRef({ x: 0, y: 0, tx: 0, ty: 0, frame: 0, on: false })

  const run = () => {
    const s = live.current
    s.x += (s.tx - s.x) * 0.18
    s.y += (s.ty - s.y) * 0.18
    if (lens.current) lens.current.style.transform = `translate(${s.x - size / 2}px, ${s.y - size / 2}px)`
    s.frame = s.on || Math.hypot(s.tx - s.x, s.ty - s.y) > 0.5 ? requestAnimationFrame(run) : 0
  }

  return (
    <div
      ref={box}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse' || !box.current) return
        const r = box.current.getBoundingClientRect()
        const k = r.width / (box.current.offsetWidth || r.width)
        const s = live.current
        s.tx = (e.clientX - r.left) / k
        s.ty = (e.clientY - r.top) / k
        if (!s.on) {
          s.on = true
          s.x = s.tx
          s.y = s.ty
          if (lens.current) lens.current.style.opacity = '1'
        }
        if (!s.frame) s.frame = requestAnimationFrame(run)
      }}
      onPointerLeave={() => {
        live.current.on = false
        if (lens.current) lens.current.style.opacity = '0'
      }}
      className={`relative w-[min(520px,100%)] max-w-full overflow-hidden rounded-2xl border border-border bg-surface p-6 ${className}`}
    >
      <svg aria-hidden className="absolute size-0">
        <filter id={`fluid-${id}`} colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="2" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={refraction} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <h3 className="text-xl font-semibold text-fg">Vidro que escorre</h3>
      <p className="mt-2 text-md text-fg-muted">
        Passe o mouse por cima deste texto: a lente de vidro líquido acompanha o cursor, dobra as letras que passam por baixo e deixa um brilho fino na borda. O texto continua inteiro, selecionável e legível para quem usa leitor de tela.
      </p>
      {!reduce && (
        <span
          ref={lens}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 rounded-full opacity-0 transition-opacity duration-200"
          style={{
            width: size,
            height: size,
            backdropFilter: `url(#fluid-${id}) blur(1px) saturate(1.3) brightness(1.08)`,
            WebkitBackdropFilter: 'blur(1px) saturate(1.3) brightness(1.08)',
            boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / 0.35), inset 6px 6px 14px rgb(255 255 255 / 0.12), 0 8px 24px rgb(0 0 0 / 0.25)',
          }}
        />
      )}
    </div>
  )
}
