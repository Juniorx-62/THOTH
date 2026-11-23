import { useRef, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface TargetCursorProps {
  /** Labels of the buttons the reticle can lock onto. */
  targets?: string[]
  /** Size of the free reticle, in px. */
  size?: number
  /** Content above the buttons, inside the area the reticle follows. */
  children?: ReactNode
  className?: string
}

const CORNER = 10
const CORNERS = [
  { id: 'tl', dx: 0, dy: 0, edge: 'border-t-2 border-l-2' },
  { id: 'tr', dx: 1, dy: 0, edge: 'border-t-2 border-r-2' },
  { id: 'bl', dx: 0, dy: 1, edge: 'border-b-2 border-l-2' },
  { id: 'br', dx: 1, dy: 1, edge: 'border-b-2 border-r-2' },
]

/**
 * A reticle of four corners that follows the mouse and, over a button, snaps
 * around it like a target lock. Each corner is its own element moved only
 * with transform (no width, height or position changes, so nothing reflows);
 * the positions are written straight to the DOM from the pointer handler, with
 * no React state per move. The real cursor stays visible and the buttons are
 * ordinary buttons, so the reticle is decoration: absent on touch and with
 * reduced motion.
 */
export function TargetCursor({
  targets = ['Comprar agora', 'Saber mais', 'Salvar para depois'],
  size = 36,
  children,
  className = '',
}: TargetCursorProps) {
  const reduce = useReducedMotionConfig() ?? false
  const area = useRef<HTMLDivElement>(null)
  const corners = useRef<Array<HTMLSpanElement | null>>([])

  const place = (x: number, y: number, w: number, h: number) => {
    CORNERS.forEach((c, i) => {
      const el = corners.current[i]
      if (el) el.style.transform = `translate(${x + c.dx * (w - CORNER)}px, ${y + c.dy * (h - CORNER)}px)`
    })
  }
  const show = (on: boolean) => {
    corners.current.forEach((el) => el && (el.style.opacity = on ? '1' : '0'))
  }

  return (
    <div
      ref={area}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse' || !area.current) return
        const a = area.current.getBoundingClientRect()
        const k = a.width / (area.current.offsetWidth || a.width)
        const hit = (e.target as Element).closest<HTMLElement>('[data-target]')
        if (hit) {
          const r = hit.getBoundingClientRect()
          place((r.left - a.left) / k - 6, (r.top - a.top) / k - 6, r.width / k + 12, r.height / k + 12)
        } else place((e.clientX - a.left) / k - size / 2, (e.clientY - a.top) / k - size / 2, size, size)
        show(true)
      }}
      onPointerLeave={() => show(false)}
      className={`relative flex min-h-56 w-[min(480px,100%)] max-w-full flex-col justify-center gap-4 overflow-hidden rounded-2xl border border-border bg-surface p-6 ${className}`}
    >
      {children}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {targets.map((label, i) => (
          <button
            key={label}
            type="button"
            data-target
            className={`h-control-lg rounded-md border px-4 text-sm font-medium ${i === 0 ? 'border-primary bg-primary text-primary-fg hover:brightness-110' : 'border-border-strong bg-surface-elevated text-fg hover:bg-muted'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {CORNERS.map((c, i) => (
        <span
          key={c.id}
          ref={(el) => {
            corners.current[i] = el
          }}
          aria-hidden
          className={`pointer-events-none absolute top-0 left-0 size-2.5 border-primary opacity-0 transition-[transform,opacity] duration-150 ease-out ${c.edge}`}
        />
      ))}
    </div>
  )
}
