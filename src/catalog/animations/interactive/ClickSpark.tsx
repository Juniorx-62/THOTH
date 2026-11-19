import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { MousePointerClickIcon } from '@hugeicons/core-free-icons'

export interface ClickSparkProps {
  children?: ReactNode
  /** Sparks per click. */
  count?: number
  /** How far the sparks fly, in px. */
  radius?: number
  /** Length of each spark, in px. */
  size?: number
  /** Colour token of the sparks (fg, primary, accent…). */
  color?: string
  /** Life of a spark, in ms. */
  duration?: number
  delay?: number
  /** CSS easing of the sparks. */
  easing?: string
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void
  className?: string
}

/**
 * Point of a click inside `el`, in the element's own pixels: a scaled parent
 * (transform: scale) shrinks the box, so client coordinates are scaled back.
 * Keyboard clicks (detail 0) land in the middle.
 */
function localPoint(el: HTMLElement, e: { clientX: number; clientY: number; detail: number }) {
  if (e.detail === 0) return { x: el.clientWidth / 2, y: el.clientHeight / 2 }
  const r = el.getBoundingClientRect()
  const scale = r.width / el.offsetWidth || 1
  return { x: (e.clientX - r.left) / scale - el.clientLeft, y: (e.clientY - r.top) / scale - el.clientTop }
}

/**
 * Thin lines fly out of the exact point of a click and fade fast: a light
 * answer that shows where the person touched, without covering the content.
 * Throwaway DOM lines animated with the Web Animations API; each burst turns
 * by a random angle so two clicks never look the same. With reduced motion
 * there are no sparks.
 */
export function ClickSpark({
  children,
  count = 8,
  radius = 26,
  size = 12,
  color = 'fg',
  duration = 420,
  delay = 0,
  easing = 'cubic-bezier(0.16, 1, 0.3, 1)',
  onClick,
  className = '',
}: ClickSparkProps) {
  const layer = useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotionConfig() ?? false
  useEffect(() => () => layer.current?.replaceChildren(), [])

  const spark = (e: MouseEvent<HTMLButtonElement>) => {
    onClick?.(e)
    const box = layer.current
    if (!box || reduce) return
    const { x, y } = localPoint(e.currentTarget, e)
    const turn = Math.random() * (360 / count)
    for (let i = 0; i < count; i++) {
      const angle = turn + (360 / count) * i
      const line = document.createElement('span')
      line.style.cssText = `position:absolute;left:${x - 1}px;top:${y - size}px;width:2px;height:${size}px;border-radius:2px;background:var(--color-${color});transform-origin:50% 100%;pointer-events:none`
      box.append(line)
      line
        .animate(
          [
            { transform: `rotate(${angle}deg) translateY(0) scaleY(1)` },
            // The line moves out and shrinks to nothing at its tip.
            { transform: `rotate(${angle}deg) translateY(${-radius}px) scaleY(0)` },
          ],
          { duration, delay, easing, fill: 'both' },
        )
        .finished.then(
          () => line.remove(),
          () => line.remove(),
        )
    }
  }

  return (
    <button
      type="button"
      onClick={spark}
      className={`relative grid h-44 w-[min(320px,90vw)] max-w-full place-items-center overflow-hidden rounded-2xl border border-dashed border-border-strong bg-surface text-sm text-fg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${className}`}
    >
      {children ?? (
        <span className="flex flex-col items-center gap-2">
          <HugeiconsIcon icon={MousePointerClickIcon} className="size-5 text-fg-subtle" aria-hidden />
          Clique em qualquer lugar
        </span>
      )}
      <span ref={layer} aria-hidden className="pointer-events-none absolute inset-0" />
    </button>
  )
}
