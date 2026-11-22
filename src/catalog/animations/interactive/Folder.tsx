import { useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface FolderProps {
  /** Name of the folder, also its accessible name. */
  label?: string
  /** How many sheets sit inside (1 to 3). */
  sheets?: number
  /** How far the flap tips open, in degrees. */
  open?: number
  className?: string
}

/**
 * A manila folder that tips its flap open and lets its sheets slide up when
 * you hover, focus or press it, then closes again. It is one button that
 * toggles aria-expanded; the sheets and flap are drawn with CSS transforms
 * (perspective on the flap). With reduced motion the folder only swaps
 * between its closed and open poses, with no travel.
 */
export function Folder({
  label = 'Contratos 2026',
  sheets = 3,
  open = 55,
  className = '',
}: FolderProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [pinned, setPinned] = useState(false)
  const [over, setOver] = useState(false)
  const isOpen = pinned || over
  const t = reduce ? 'none' : 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)'
  return (
    <button
      type="button"
      aria-expanded={pinned}
      aria-label={label}
      onClick={() => setPinned((p) => !p)}
      onPointerEnter={() => setOver(true)}
      onPointerLeave={() => setOver(false)}
      onFocus={() => setOver(true)}
      onBlur={() => setOver(false)}
      className={`group relative block h-44 w-56 max-w-full rounded-xl outline-offset-4 ${className}`}
      style={{ perspective: 700 }}
    >
      {/* Back panel and tab */}
      <span aria-hidden className="absolute inset-x-0 top-6 bottom-0 rounded-xl bg-chart-3 shadow-md" />
      <span aria-hidden className="absolute top-1 left-0 h-8 w-20 rounded-t-lg bg-chart-3" />
      {/* Sheets */}
      {Array.from({ length: Math.max(1, Math.min(3, sheets)) }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className="absolute inset-x-5 top-10 bottom-4 rounded-md border border-border bg-surface-elevated"
          style={{ transform: isOpen ? `translateY(${-34 - i * 14}px) rotate(${(i - 1) * 4}deg)` : `translateY(${-i * 2}px)`, transition: t, zIndex: i }}
        />
      ))}
      {/* Front flap */}
      <span
        aria-hidden
        className="absolute inset-x-0 top-12 bottom-0 z-10 flex items-end rounded-xl bg-chart-1 p-3 text-left shadow-lg"
        style={{ transformOrigin: 'bottom', transform: isOpen ? `rotateX(-${open * 0.45}deg)` : 'rotateX(0deg)', transition: t }}
      >
        <span className="text-sm font-semibold text-primary-fg">{label}</span>
      </span>
    </button>
  )
}
