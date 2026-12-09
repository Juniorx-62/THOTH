import type { CSSProperties, PointerEvent } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface SpotlightProps {
  /** The cards of the grid. */
  items?: string[]
  /** Diameter of the glow, in px. */
  size?: number
  /** Strength of the glow, in percent of the primary colour. */
  intensity?: number
  /** How long the glow takes to appear and fade, in ms. */
  duration?: number
  className?: string
}

/** Pointer position inside the card, as CSS variables: no React render per frame. */
function track(e: PointerEvent<HTMLDivElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  // Divided by the scale: inside a scaled container (a reduced preview) the screen pixels are not the element's own.
  const k = r.width / (e.currentTarget.offsetWidth || r.width) || 1
  e.currentTarget.style.setProperty('--x', `${(e.clientX - r.left) / k}px`)
  e.currentTarget.style.setProperty('--y', `${(e.clientY - r.top) / k}px`)
}

/**
 * A grid of cards where a soft glow follows the pointer inside the card under
 * it. Pointer moves only update two CSS variables (--x and --y), so React does
 * not re-render while the mouse moves. The glow fades in and out; with
 * reduced motion it appears and disappears at once.
 */
export function Spotlight({
  items = ['Prévias automáticas', 'Funções na nuvem', 'Análises', 'Registro de auditoria'],
  size = 220,
  intensity = 28,
  duration = 300,
  className = '',
}: SpotlightProps) {
  const reduce = useReducedMotionConfig() ?? false
  const style = {
    '--size': `${size}px`,
    '--glow': `color-mix(in oklab, var(--color-primary) ${intensity}%, transparent)`,
  } as CSSProperties

  return (
    // Two columns when there is room (up to 21rem), one column on small phones, so no title is broken in the middle of a word.
    <div className={`grid w-full max-w-[21rem] grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] justify-items-center gap-3 ${className}`}>
      {items.map((title) => (
        <div key={title} onPointerMove={track} style={style} className="group/spotlight relative h-24 w-40 max-w-full overflow-hidden rounded-xl border border-border-strong bg-surface-elevated p-3">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover/spotlight:opacity-100"
            style={{
              transitionDuration: `${reduce ? 0 : duration}ms`,
              background: 'radial-gradient(var(--size) circle at var(--x, 50%) var(--y, 50%), var(--glow), transparent 70%)',
            }}
          />
          <span className="relative text-sm font-medium wrap-break-word text-fg">{title}</span>
        </div>
      ))}
    </div>
  )
}
