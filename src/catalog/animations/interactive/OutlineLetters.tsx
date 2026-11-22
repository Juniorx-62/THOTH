import { useId, useRef, type PointerEvent } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface OutlineLettersProps {
  text?: string
  /** Radius around the pointer where the letters turn into outlines, in px. */
  reach?: number
  /** Dash length of the outline, in px (0 draws a solid line). */
  dash?: number
  className?: string
}

/**
 * A wordmark whose letters turn into dashed vector outlines around the
 * pointer, like a design tool showing the shapes behind the type. Two copies
 * of the same SVG text are stacked: the filled one is masked away inside a
 * soft circle that follows the pointer, revealing the outlined one below.
 * The mask moves by a CSS variable, so React never renders per frame. The
 * wordmark is read once; with reduced motion it stays filled.
 */
export function OutlineLetters({
  text = 'Vetor',
  reach = 90,
  dash = 4,
  className = '',
}: OutlineLettersProps) {
  const reduce = useReducedMotionConfig() ?? false
  const id = `outline-${useId().replace(/[^\w-]/g, '')}`
  const fill = useRef<SVGSVGElement>(null)
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || !fill.current) return
    const r = e.currentTarget.getBoundingClientRect()
    const k = r.width / (e.currentTarget.offsetWidth || r.width)
    fill.current.style.setProperty('--x', `${(e.clientX - r.left) / k}px`)
    fill.current.style.setProperty('--y', `${(e.clientY - r.top) / k}px`)
    fill.current.style.setProperty('--r', `${reach}px`)
  }
  const leave = () => fill.current?.style.setProperty('--r', '0px')
  const word = (
    <text x="50%" y="55%" textAnchor="middle" dominantBaseline="middle" fontSize="110" fontWeight="700" letterSpacing="-3">
      {text}
    </text>
  )
  const mask = 'radial-gradient(circle var(--r, 0px) at var(--x, 50%) var(--y, 50%), transparent 70%, #000 100%)'
  return (
    <div onPointerMove={move} onPointerLeave={leave} className={`relative w-[min(560px,100%)] max-w-full touch-pan-y select-none ${className}`}>
      <span className="sr-only">{text}</span>
      <svg viewBox="0 0 560 160" aria-hidden className="block h-auto w-full overflow-visible fill-none stroke-primary-emphasis" strokeWidth="1.5" strokeDasharray={dash ? `${dash} ${dash / 2}` : undefined}>
        {word}
      </svg>
      <svg
        ref={fill}
        id={id}
        viewBox="0 0 560 160"
        aria-hidden
        className="absolute inset-0 block h-auto w-full overflow-visible fill-fg"
        style={{ WebkitMaskImage: mask, maskImage: mask }}
      >
        {word}
      </svg>
    </div>
  )
}
