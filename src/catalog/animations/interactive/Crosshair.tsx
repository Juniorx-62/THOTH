import { useRef, type PointerEvent, type ReactNode } from 'react'

export interface CrosshairProps {
  /** Shows the pointer's position next to the cross. */
  coordinates?: boolean
  /** Content under the crosshair. */
  children?: ReactNode
  className?: string
}

/**
 * Two thin lines that cross at the pointer, across the whole area, like a
 * drafting table or a camera viewfinder, with the position in px beside it.
 * The lines move by transform written straight to the DOM. Decoration only:
 * hidden from screen readers and absent on touch. With reduced motion the
 * lines still follow (they only track the pointer, no animation).
 */
export function Crosshair({
  coordinates = true,
  children,
  className = '',
}: CrosshairProps) {
  const h = useRef<HTMLSpanElement>(null)
  const v = useRef<HTMLSpanElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const k = r.width / (e.currentTarget.offsetWidth || r.width)
    const x = Math.round((e.clientX - r.left) / k)
    const y = Math.round((e.clientY - r.top) / k)
    if (layer.current) layer.current.style.opacity = '1'
    if (h.current) h.current.style.transform = `translateY(${y}px)`
    if (v.current) v.current.style.transform = `translateX(${x}px)`
    if (label.current) {
      label.current.style.transform = `translate(${x + 10}px, ${y + 10}px)`
      label.current.textContent = `${x}, ${y}`
    }
  }
  return (
    <div
      onPointerMove={move}
      onPointerLeave={() => layer.current && (layer.current.style.opacity = '0')}
      className={`relative grid h-64 w-[min(560px,100%)] max-w-full cursor-crosshair place-items-center overflow-hidden rounded-2xl border border-border bg-surface ${className}`}
    >
      {children ?? <p className="text-center text-2xl font-semibold tracking-tight text-fg select-none">Mire em qualquer ponto</p>}
      <div ref={layer} aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200">
        <span ref={h} className="absolute inset-x-0 top-0 h-px bg-primary-emphasis" />
        <span ref={v} className="absolute inset-y-0 left-0 w-px bg-primary-emphasis" />
        {coordinates && <span ref={label} className="absolute top-0 left-0 rounded-sm bg-surface-overlay px-1 font-mono text-2xs text-fg-muted tabular-nums" />}
      </div>
    </div>
  )
}
