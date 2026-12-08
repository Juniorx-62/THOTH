import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

export interface DragBallProps {
  /** Corner where the ball rests. */
  corner: Corner
  onCornerChange: (corner: Corner) => void
  /** Accessible name, e.g. "Assistente". */
  label: string
  /** What the ball shows (an icon, an initial). */
  children?: ReactNode
  /** Diameter in px. */
  size?: number
  /** Gap from the edges in px. */
  inset?: number
  disabled?: boolean
  className?: string
}

const order: Corner[] = ['top-left', 'top-right', 'bottom-right', 'bottom-left']
const names: Record<Corner, string> = { 'top-left': 'canto superior esquerdo', 'top-right': 'canto superior direito', 'bottom-left': 'canto inferior esquerdo', 'bottom-right': 'canto inferior direito' }

/**
 * A floating ball you can drag; on release it settles in the nearest corner of its container.
 * Dragging is never the only way: with the ball focused, the arrow keys move it to the next
 * corner and the new place is announced. With reduced motion the ball jumps instead of gliding.
 */
export function DragBall({ corner, onCornerChange, label, children, size = 48, inset = 12, disabled = false, className }: DragBallProps) {
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef<{ dx: number; dy: number } | null>(null)
  /** Latest position while dragging; read on release so fast events never see an older render. */
  const latest = useRef<{ x: number; y: number } | null>(null)
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)

  const rest = (c: Corner) => ({
    left: c.endsWith('left') ? inset : `calc(100% - ${size + inset}px)`,
    top: c.startsWith('top') ? inset : `calc(100% - ${size + inset}px)`,
  })

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (disabled || !box.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const b = e.currentTarget.getBoundingClientRect()
    const r = box.current.getBoundingClientRect()
    // Divided by the scale: inside a scaled container (a reduced preview) the screen pixels are not the element's own.
    const k = r.width / (box.current.offsetWidth || r.width) || 1
    drag.current = { dx: (e.clientX - b.left) / k, dy: (e.clientY - b.top) / k }
    latest.current = { x: (b.left - r.left) / k, y: (b.top - r.top) / k }
    setPos(latest.current)
  }
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (!drag.current || !box.current) return
    const r = box.current.getBoundingClientRect()
    const k = r.width / (box.current.offsetWidth || r.width) || 1
    latest.current = {
      x: Math.min(r.width / k - size, Math.max(0, (e.clientX - r.left) / k - drag.current.dx)),
      y: Math.min(r.height / k - size, Math.max(0, (e.clientY - r.top) / k - drag.current.dy)),
    }
    setPos(latest.current)
  }
  const up = () => {
    const at = latest.current
    if (!drag.current || !box.current || !at) return
    drag.current = null
    latest.current = null
    const r = box.current.getBoundingClientRect()
    const left = at.x + size / 2 < r.width / 2
    const top = at.y + size / 2 < r.height / 2
    setPos(null)
    onCornerChange(`${top ? 'top' : 'bottom'}-${left ? 'left' : 'right'}` as Corner)
  }
  const key = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return
    const i = order.indexOf(corner)
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (step) {
      e.preventDefault()
      onCornerChange(order[(i + step + order.length) % order.length]!)
    }
  }

  const at = pos ? { left: pos.x, top: pos.y } : rest(corner)
  return (
    <div ref={box} className={cx('relative h-full min-h-48 w-full overflow-hidden rounded-xl border border-dashed border-border-strong bg-muted/30', className)}>
      <button
        type="button"
        aria-label={`${label}, ${names[corner]}. Arraste ou use as setas para mudar de canto.`}
        disabled={disabled}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
        className={cx(
          'absolute grid touch-none place-items-center rounded-full bg-primary text-primary-fg shadow-lg select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50',
          pos ? 'cursor-grabbing' : 'cursor-grab transition-[left,top] duration-300 ease-out motion-reduce:transition-none',
        )}
        style={{ width: size, height: size, ...at }}
      >
        {children ?? <span aria-hidden className="text-sm font-semibold">A</span>}
      </button>
      <span aria-live="polite" className="sr-only">
        {label}: {names[corner]}.
      </span>
    </div>
  )
}
