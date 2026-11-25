import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface OverflowListProps<T> {
  items: T[]
  /** How each item looks. */
  renderItem: (item: T, index: number) => ReactNode
  /** Key of an item. */
  getKey: (item: T, index: number) => string
  /** The most items shown in the row, even if more would fit. */
  max?: number
  /** Gap between items, in px. */
  gap?: number
  /** Accessible name of the list. */
  label: string
  /** Text of the "+N" button (receives how many are hidden). */
  moreLabel?: (hidden: number) => string
  /** Text of the button that folds the list back. */
  lessLabel?: string
  className?: string
}

/**
 * A row of items that shows as many as fit and folds the rest into a "+N"
 * button (tags, avatars, filters). The count follows the width of the row: it
 * is measured from a hidden copy of every item and redone when the row
 * resizes. "+N" opens the full list in place (wrapping onto more lines) and
 * "Mostrar menos" folds it back.
 */
export function OverflowList<T>({ items, renderItem, getKey, max = Infinity, gap = 8, label, moreLabel = (n) => `+${n}`, lessLabel = 'Mostrar menos', className }: OverflowListProps<T>) {
  const box = useRef<HTMLDivElement>(null)
  const sizes = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState(items.length)
  const [open, setOpen] = useState(false)
  const id = useId()

  useLayoutEffect(() => {
    const host = box.current
    const meter = sizes.current
    if (!host || !meter) return
    const measure = () => {
      const available = host.clientWidth
      const widths = [...meter.querySelectorAll<HTMLElement>('[data-item]')].map((e) => e.offsetWidth)
      const chip = meter.querySelector<HTMLElement>('[data-chip]')?.offsetWidth ?? 48
      const total = widths.reduce((a, w) => a + w, 0) + gap * Math.max(0, widths.length - 1)
      if (total <= available && widths.length <= max) return setFit(widths.length)
      let used = 0
      let n = 0
      for (const w of widths) {
        const next = used + w + (n ? gap : 0)
        if (next + gap + chip > available || n >= max) break
        used = next
        n++
      }
      setFit(Math.max(1, n))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(host)
    return () => ro.disconnect()
  }, [items, gap, max, moreLabel])

  const hidden = items.length - fit
  const shown = open ? items : items.slice(0, fit)
  const chip = 'relative inline-flex h-7 shrink-0 after:absolute after:-inset-x-1.5 after:-inset-y-3 after:content-[""] items-center rounded-full border border-border bg-surface px-2.5 text-xs font-medium text-fg-muted outline-none hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring'

  return (
    <div ref={box} className={cx('relative w-full', className)}>
      <ul aria-label={label} id={id} className={cx('flex items-center', open ? 'flex-wrap' : 'flex-nowrap overflow-hidden')} style={{ gap }}>
        {shown.map((item, i) => (
          <li key={getKey(item, i)} className="shrink-0">
            {renderItem(item, i)}
          </li>
        ))}
        {hidden > 0 && !open && (
          <li className="shrink-0">
            <button type="button" aria-expanded={false} aria-controls={id} aria-label={`${moreLabel(hidden)}: mostrar os outros ${hidden}`} onClick={() => setOpen(true)} className={chip}>
              {moreLabel(hidden)}
            </button>
          </li>
        )}
        {open && hidden > 0 && (
          <li className="shrink-0">
            <button type="button" aria-expanded aria-controls={id} onClick={() => setOpen(false)} className={chip}>
              {lessLabel}
            </button>
          </li>
        )}
      </ul>
      {/* Hidden copy of every item, only to read their widths. */}
      <div ref={sizes} aria-hidden inert className="pointer-events-none invisible absolute top-0 left-0 flex h-0 flex-nowrap overflow-hidden" style={{ gap }}>
        {items.map((item, i) => (
          <div key={getKey(item, i)} data-item className="shrink-0">
            {renderItem(item, i)}
          </div>
        ))}
        <span data-chip className={chip}>
          {moreLabel(items.length)}
        </span>
      </div>
    </div>
  )
}
