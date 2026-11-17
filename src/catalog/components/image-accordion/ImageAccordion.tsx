import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface AccordionImage {
  id: string
  title: string
  description?: string
  image: string
  alt: string
  /** Where the subject is in the photo, so it stays in view when the panel is narrow ("40% 50%"). */
  focus?: string
  icon?: ReactNode
  /** Optional link shown on the open panel. */
  href?: string
  linkLabel?: string
}

export interface ImageAccordionProps {
  items: AccordionImage[]
  /** Index of the open panel. Controlled. */
  value?: number
  defaultValue?: number
  onValueChange?: (index: number) => void
  /** Opens a panel when the mouse rests on it (devices with a mouse only). */
  openOnHover?: boolean
  /** Grey photos on the closed panels, colour on the open one. */
  grayscale?: boolean
  /** Height in px when the panels sit side by side; stacked, they are taller. */
  height?: number
  /** Accessible name of the group. */
  label: string
  className?: string
}

/**
 * Photo panels side by side; the open one takes most of the width and shows
 * its title and text, the others shrink to strips with a vertical name.
 * Hover, focus, click or the arrow keys open a panel. In a narrow space the
 * panels stack and open downward.
 */
export function ImageAccordion({
  items,
  value,
  defaultValue = 0,
  onValueChange,
  openOnHover = true,
  grayscale = true,
  height = 440,
  label,
  className,
}: ImageAccordionProps) {
  const [inner, setInner] = useState(defaultValue)
  const active = Math.min(Math.max(value ?? inner, 0), Math.max(0, items.length - 1))
  const id = useId()
  const buttons = useRef<Array<HTMLButtonElement | null>>([])

  const open = (i: number) => {
    if (i === active) return
    if (value === undefined) setInner(i)
    onValueChange?.(i)
  }

  // Arrows walk the panels like tabs (Home and End to the ends); focus opens the panel.
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = items.length - 1
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (i === last ? 0 : i + 1) : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (i === 0 ? last : i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : -1
    if (next < 0) return
    e.preventDefault()
    buttons.current[next]?.focus()
  }

  // The open panel is 5 parts wide, the others 1 part: the grid track sizes animate.
  const tracks = items.map((_, i) => (i === active ? '5fr' : '1fr')).join(' ')

  return (
    <div className={cx('@container w-full', className)}>
      <ul
        aria-label={label}
        className={cx(
          'grid w-full gap-2 transition-[grid-template-columns,grid-template-rows] duration-500 ease-out motion-reduce:transition-none',
          // Wide: panels in a row. Narrow (container under 42rem): panels stacked.
          'grid-cols-1 [grid-template-rows:var(--tracks)] @2xl:[grid-template-columns:var(--tracks)] @2xl:[grid-template-rows:1fr]',
          'h-(--h-stacked) @2xl:h-(--h)',
        )}
        style={{ '--tracks': tracks, '--h': `${height}px`, '--h-stacked': `${Math.round(height * 1.3)}px` } as CSSProperties}
      >
        {items.map((item, i) => {
          const isOpen = i === active
          return (
            <li
              key={item.id}
              data-active={isOpen || undefined}
              onMouseEnter={openOnHover ? (e) => e.nativeEvent instanceof MouseEvent && matchMedia('(hover: hover)').matches && open(i) : undefined}
              className="group relative min-h-0 min-w-0 overflow-hidden rounded-xl border border-border bg-muted @2xl:min-w-20"
            >
              <img
                src={item.image}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                draggable={false}
                className={cx(
                  'absolute inset-0 size-full object-cover transition-[scale,filter] duration-300 ease-out motion-reduce:transition-none',
                  'scale-110 group-data-active:scale-100',
                  grayscale && 'grayscale group-data-active:grayscale-0',
                )}
                style={{ objectPosition: item.focus }}
              />
              <span aria-hidden className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent" />

              {/* The whole panel is the button that opens it. */}
              <button
                ref={(el) => {
                  buttons.current[i] = el
                }}
                type="button"
                id={`${id}-tab-${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-panel-${i}`}
                onClick={() => open(i)}
                onFocus={() => open(i)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className="absolute inset-0 z-1 cursor-pointer rounded-xl outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="sr-only">{item.title}</span>
              </button>

              {/* Closed: the name runs down the strip, read top to bottom (side by side only). */}
              <span
                aria-hidden
                className="pointer-events-none absolute top-4 left-1/2 hidden origin-top-left translate-x-2.5 rotate-90 text-sm font-light tracking-wide whitespace-nowrap text-white/85 uppercase opacity-100 transition-opacity duration-300 ease-out group-data-active:opacity-0 @2xl:block"
              >
                {item.title}
              </span>
              {/* Stacked: the name sits on the strip. */}
              <span aria-hidden className="pointer-events-none absolute inset-x-4 bottom-3 truncate text-sm font-medium text-white/90 transition-opacity duration-300 group-data-active:opacity-0 @2xl:hidden">
                {item.title}
              </span>

              <article
                id={`${id}-panel-${i}`}
                aria-labelledby={`${id}-tab-${i}`}
                // Closed panels keep their text at opacity 0 (so it can fade in), out of reach of Tab and screen readers.
                inert={!isOpen}
                className="pointer-events-none absolute inset-0 z-2 flex flex-col justify-end gap-2 p-5"
              >
                {item.icon && <div className="text-white/90 opacity-0 transition-opacity delay-75 duration-300 ease-out group-data-active:opacity-100">{item.icon}</div>}
                <h3 className="text-xl font-semibold text-white opacity-0 transition-opacity delay-150 duration-300 ease-out group-data-active:opacity-100">{item.title}</h3>
                {item.description && (
                  <p className="w-full max-w-sm text-sm text-white/80 opacity-0 transition-opacity delay-225 duration-300 ease-out group-data-active:opacity-100">{item.description}</p>
                )}
                {item.href && (
                  <a
                    href={item.href}
                    className="pointer-events-auto mt-1 w-fit rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black opacity-0 outline-offset-2 transition-opacity delay-300 duration-300 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-white group-data-active:opacity-100"
                  >
                    {item.linkLabel ?? 'Ver mais'}
                  </a>
                )}
              </article>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
