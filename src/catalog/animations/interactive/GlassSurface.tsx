import { useRef, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface GlassSurfaceProps {
  /** Blur behind the glass, in px. */
  blur?: number
  /** Strength of the light that follows the pointer across the glass, 0 to 1. */
  shine?: number
  /** What sits on the glass. */
  children?: ReactNode
  className?: string
}

/**
 * A pane of frosted glass: the backdrop is blurred and saturated, the edge
 * catches light along the top and left, and a soft highlight follows the
 * pointer across the surface. The blur sits on the pane and never changes;
 * the highlight is a separate overlay whose centre moves through two CSS
 * variables, so the blurred layer is not repainted on every pointer move. It
 * is a plain container, so what is written on it stays real text. With
 * reduced motion the highlight stays centred.
 */
export function GlassSurface({
  blur = 14,
  shine = 0.5,
  children = (
    <>
      <p className="text-md font-semibold text-fg">Vidro fosco</p>
      <p className="mt-1 text-sm text-fg-muted">Tudo o que passa por trás fica desfocado e brilha.</p>
    </>
  ),
  className = '',
}: GlassSurfaceProps) {
  const reduce = useReducedMotionConfig() ?? false
  const box = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={box}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse' || !box.current) return
        const r = box.current.getBoundingClientRect()
        box.current.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`)
        box.current.style.setProperty('--gy', `${((e.clientY - r.top) / r.height) * 100}%`)
      }}
      className={`relative w-[min(420px,100%)] max-w-full overflow-hidden rounded-2xl p-6 ${className}`}
      style={{
        backdropFilter: `blur(${blur}px) saturate(1.5)`,
        WebkitBackdropFilter: `blur(${blur}px) saturate(1.5)`,
        background: 'color-mix(in oklab, var(--color-surface) 45%, transparent)',
        boxShadow: 'inset 1px 1px 0 rgb(255 255 255 / 0.45), inset -1px -1px 0 rgb(255 255 255 / 0.08), 0 12px 32px rgb(0 0 0 / 0.25)',
        border: '1px solid rgb(255 255 255 / 0.18)',
      }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(circle at var(--gx, 30%) var(--gy, 20%), rgb(255 255 255 / ${shine * 0.35}), transparent 55%)` }}
      />
      <div className="relative">{children}</div>
    </div>
  )
}
