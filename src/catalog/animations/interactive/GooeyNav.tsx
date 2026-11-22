import { useEffect, useId, useRef, useState } from 'react'
import { motion, useReducedMotionConfig } from 'motion/react'

export interface GooeyNavProps {
  /** Labels of the links. */
  items?: string[]
  /** How gooey the blob is: higher merges more as it stretches. */
  goo?: number
  className?: string
}

/**
 * A navigation bar whose active marker is a blob of "goo": it stretches and
 * snaps as it slides to the item you pick, drawn by an SVG blur-and-contrast
 * filter on the marker only (the labels stay crisp above it). The marker moves
 * and stretches with transform only (a spring on x and scaleX), never with
 * left or width. The items are real buttons with aria-current on the active
 * one; with reduced motion the marker jumps with no stretch.
 */
export function GooeyNav({
  items = ['Início', 'Produtos', 'Preços', 'Contato'],
  goo = 12,
  className = '',
}: GooeyNavProps) {
  const reduce = useReducedMotionConfig() ?? false
  const id = useId().replace(/:/g, '')
  const [active, setActive] = useState(0)
  const list = useRef<HTMLUListElement>(null)
  const [box, setBox] = useState({ left: 0, width: 1 })

  useEffect(() => {
    const place = () => {
      const li = list.current?.children[active] as HTMLElement | undefined
      if (li) setBox({ left: li.offsetLeft, width: li.offsetWidth })
    }
    place()
    const ro = new ResizeObserver(place)
    if (list.current) ro.observe(list.current)
    return () => ro.disconnect()
  }, [active, items.length])

  return (
    <nav aria-label="Seções" className={`relative w-full max-w-full overflow-x-auto rounded-full border border-border bg-surface-elevated p-1.5 sm:w-fit ${className}`}>
      <svg aria-hidden className="absolute size-0">
        <filter id={`goo-${id}`}>
          <feGaussianBlur in="SourceGraphic" stdDeviation={goo / 2} result="b" />
          <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
        </filter>
      </svg>
      <div aria-hidden className="pointer-events-none absolute inset-1.5" style={{ filter: `url(#goo-${id})` }}>
        <motion.span
          className="absolute inset-y-0 left-0 w-px origin-left rounded-full bg-primary"
          initial={false}
          animate={{ x: box.left, scaleX: box.width }}
          transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 30 }}
        />
      </div>
      <ul ref={list} className="relative m-0 flex list-none gap-1 p-0">
        {items.map((label, i) => (
          <li key={label}>
            <button
              type="button"
              aria-current={i === active ? 'page' : undefined}
              onClick={() => setActive(i)}
              className={`h-control-md rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors ${i === active ? 'text-primary-fg' : 'text-fg-muted hover:text-fg'}`}
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
