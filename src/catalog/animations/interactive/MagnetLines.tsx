import { useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface MagnetLinesProps {
  /** Lines per row and number of rows. */
  columns?: number
  rows?: number
  /** Length of each line, in px. */
  lineLength?: number
  /** Resting angle of the lines, in degrees. */
  baseAngle?: number
  className?: string
}

/**
 * A grid of short lines that turn toward the pointer like iron filings near a
 * magnet, then settle back to their resting angle when it leaves. The angle
 * of each line is written straight to its style (no re-render per move).
 * Decoration only: hidden from screen readers, and with reduced motion the
 * lines keep their resting angle.
 */
export function MagnetLines({
  columns = 9,
  rows = 7,
  lineLength = 28,
  baseAngle = -10,
  className = '',
}: MagnetLinesProps) {
  const reduce = useReducedMotionConfig() ?? false
  const grid = useRef<HTMLDivElement>(null)

  const aim = (x: number, y: number) => {
    grid.current?.querySelectorAll<HTMLElement>('[data-line]').forEach((line) => {
      const r = line.getBoundingClientRect()
      const angle = (Math.atan2(y - (r.top + r.height / 2), x - (r.left + r.width / 2)) * 180) / Math.PI
      line.style.rotate = `${angle}deg`
    })
  }
  const rest = () => {
    grid.current?.querySelectorAll<HTMLElement>('[data-line]').forEach((line) => {
      line.style.rotate = `${baseAngle}deg`
    })
  }

  return (
    <div
      ref={grid}
      aria-hidden
      onPointerMove={(e) => !reduce && aim(e.clientX, e.clientY)}
      onPointerLeave={rest}
      className={`grid w-[min(460px,100%)] max-w-full touch-pan-y place-items-center rounded-2xl border border-border bg-surface p-4 ${className}`}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, rowGap: 8 }}
    >
      {Array.from({ length: columns * rows }, (_, i) => (
        <span
          key={i}
          data-line
          className="block h-0.5 max-w-full rounded-full bg-primary transition-[rotate] duration-150 ease-out motion-reduce:transition-none"
          style={{ width: lineLength, rotate: `${baseAngle}deg` }}
        />
      ))}
    </div>
  )
}
