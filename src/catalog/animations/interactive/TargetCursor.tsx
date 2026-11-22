import { useRef, useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface TargetCursorProps {
  /** Labels of the buttons the reticle can lock onto. */
  targets?: string[]
  /** Size of the free reticle, in px. */
  size?: number
  className?: string
}

interface Box {
  x: number
  y: number
  w: number
  h: number
}

const CORNERS = [
  'top-0 left-0 border-current border-t-2 border-l-2',
  'top-0 right-0 border-current border-t-2 border-r-2',
  'bottom-0 left-0 border-current border-b-2 border-l-2',
  'bottom-0 right-0 border-current border-b-2 border-r-2',
]

/**
 * A reticle of four corners that follows the mouse and, over a button, snaps
 * around it like a target lock. The real cursor stays visible and the buttons
 * are ordinary buttons, so the reticle is decoration only: it does not
 * appear on touch screens and does not move with reduced motion.
 */
export function TargetCursor({
  targets = ['Comprar agora', 'Saber mais', 'Salvar para depois'],
  size = 36,
  className = '',
}: TargetCursorProps) {
  const reduce = useReducedMotionConfig() ?? false
  const area = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState<Box | null>(null)

  const move = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse' || !area.current) return
    const a = area.current.getBoundingClientRect()
    const hit = (e.target as Element).closest<HTMLElement>('[data-target]')
    if (hit) {
      const r = hit.getBoundingClientRect()
      setBox({ x: r.left - a.left - 6, y: r.top - a.top - 6, w: r.width + 12, h: r.height + 12 })
    } else {
      setBox({ x: e.clientX - a.left - size / 2, y: e.clientY - a.top - size / 2, w: size, h: size })
    }
  }

  return (
    <div
      ref={area}
      onPointerMove={move}
      onPointerLeave={() => setBox(null)}
      className={`relative flex min-h-56 w-[min(480px,100%)] max-w-full flex-wrap items-center justify-center gap-4 overflow-hidden rounded-2xl border border-border bg-surface p-6 ${className}`}
    >
      {targets.map((label) => (
        <button
          key={label}
          type="button"
          data-target
          className="h-control-lg rounded-md border border-border-strong bg-surface-elevated px-4 text-sm font-medium text-fg hover:bg-muted"
        >
          {label}
        </button>
      ))}
      {box && (
        <span
          aria-hidden
          className="pointer-events-none absolute text-primary transition-[left,top,width,height] duration-150 ease-out"
          style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
        >
          {CORNERS.map((c) => (
            <span key={c} className={`absolute size-2.5 ${c}`} />
          ))}
        </span>
      )}
    </div>
  )
}
