import { useState } from 'react'

export interface PillNavProps {
  /** Labels of the links. */
  items?: string[]
  /** How long the fill takes to rise, in ms. */
  speed?: number
  className?: string
}

/**
 * A row of pill-shaped links. On hover or focus a disc of the accent colour
 * rises from the bottom of the pill and fills it, flipping the label colour;
 * the current page keeps the fill. The items are real buttons with
 * aria-current on the current one. With reduced motion the fill switches
 * with no travel.
 */
export function PillNav({
  items = ['Início', 'Sobre', 'Serviços', 'Blog', 'Contato'],
  speed = 350,
  className = '',
}: PillNavProps) {
  const [current, setCurrent] = useState(0)
  return (
    <nav aria-label="Principal" className={`w-fit max-w-full overflow-x-auto rounded-full border border-border bg-surface-elevated p-1.5 ${className}`}>
      <ul className="m-0 flex list-none gap-1 p-0">
        {items.map((label, i) => (
          <li key={label}>
            <button
              type="button"
              aria-current={i === current ? 'page' : undefined}
              onClick={() => setCurrent(i)}
              className="group relative isolate block h-control-md overflow-hidden rounded-full px-4 text-sm font-medium whitespace-nowrap text-fg"
            >
              <span
                aria-hidden
                className={`absolute inset-0 -z-10 origin-bottom rounded-full bg-primary ease-out motion-reduce:transition-none ${i === current ? 'scale-y-100' : 'scale-y-0 group-hover:scale-y-100 group-focus-visible:scale-y-100'}`}
                style={{ transition: `transform ${speed}ms` }}
              />
              <span className={`relative transition-colors group-hover:text-primary-fg group-focus-visible:text-primary-fg ${i === current ? 'text-primary-fg' : ''}`}>{label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
