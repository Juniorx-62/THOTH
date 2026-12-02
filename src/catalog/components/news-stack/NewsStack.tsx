import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface NewsItem {
  id: string
  title: string
  text: string
  /** Link of the news; omit for a card that is only read. */
  href?: string
  /** Small text above the title ("Novo", "Dica"). */
  tag?: string
  icon?: ReactNode
}

export interface NewsStackProps {
  items: NewsItem[]
  /** Called when a card leaves, by swipe, button or key. */
  onDismiss?: (item: NewsItem) => void
  /** How many cards peek out behind the first. */
  peek?: number
  /** Accessible name of the region. */
  label?: string
  className?: string
}

const SWIPE = 72

/**
 * A stack of short news for a sidebar corner: the first card shows in full and
 * the next ones peek out behind it. Dismiss the first by dragging it sideways,
 * with its "Dispensar" button or with Delete when it has focus; the next one
 * takes its place. When the stack is empty it renders nothing.
 */
export function NewsStack({ items, onDismiss, peek = 2, label = 'Novidades', className }: NewsStackProps) {
  const [gone, setGone] = useState<string[]>([])
  const [drag, setDrag] = useState(0)
  const [leaving, setLeaving] = useState<string | null>(null)
  const start = useRef<number | null>(null)
  const dragRef = useRef(0)
  const live = items.filter((i) => !gone.includes(i.id))
  if (live.length === 0) return null

  const dismiss = (item: NewsItem) => {
    setLeaving(item.id)
    setTimeout(() => {
      setGone((g) => [...g, item.id])
      setLeaving(null)
      setDrag(0)
      onDismiss?.(item)
    }, 160)
  }

  const onDown = (e: PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('a,button')) return
    start.current = e.clientX
    dragRef.current = 0
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* no active pointer (a synthetic event): the drag still works inside the card */
    }
  }
  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (start.current === null) return
    dragRef.current = e.clientX - start.current
    setDrag(dragRef.current)
  }
  const onUp = (item: NewsItem) => {
    if (start.current === null) return
    start.current = null
    if (Math.abs(dragRef.current) > SWIPE) dismiss(item)
    else setDrag(0)
  }
  const onKey = (e: KeyboardEvent<HTMLElement>, item: NewsItem) => {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      dismiss(item)
    }
  }

  const shown = live.slice(0, peek + 1)
  return (
    <section aria-label={label} className={cx('relative w-full', className)} style={{ paddingBottom: (shown.length - 1) * 8 }}>
      {shown
        .map((item, depth) => ({ item, depth }))
        .reverse()
        .map(({ item, depth }) => {
          const first = depth === 0
          const out = leaving === item.id
          return (
            <article
              key={item.id}
              tabIndex={first ? 0 : -1}
              aria-hidden={first ? undefined : true}
              inert={first ? undefined : true}
              onPointerDown={first ? onDown : undefined}
              onPointerMove={first ? onMove : undefined}
              onPointerUp={first ? () => onUp(item) : undefined}
              onPointerCancel={first ? () => ((start.current = null), setDrag(0)) : undefined}
              onKeyDown={first ? (e) => onKey(e, item) : undefined}
              className={cx(
                'rounded-xl border border-border bg-surface p-3 text-sm shadow-sm transition-[transform,opacity] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none',
                first ? 'relative touch-pan-y cursor-grab active:cursor-grabbing' : 'absolute inset-x-0 top-0',
              )}
              style={{
                transform: first ? `translateX(${out ? Math.sign(drag || 1) * 240 : drag}px)` : `translateY(${depth * 8}px) scale(${1 - depth * 0.05})`,
                opacity: first ? (out ? 0 : 1 - Math.min(Math.abs(drag) / 240, 0.6)) : 1 - depth * 0.25,
                transformOrigin: 'bottom center',
                zIndex: 10 - depth,
              }}
            >
              <div className="flex items-start gap-2">
                {item.icon && <span className="mt-0.5 shrink-0 text-fg-muted">{item.icon}</span>}
                <div className="min-w-0 flex-1">
                  {item.tag && <p className="mb-0.5 text-2xs font-medium uppercase tracking-wider text-fg-subtle">{item.tag}</p>}
                  <h3 className="font-medium text-fg">{item.title}</h3>
                  <p className="mt-0.5 text-fg-muted">{item.text}</p>
                  <div className="mt-2 flex items-center gap-3 text-xs pointer-coarse:gap-1">
                    {item.href && (
                      <a href={item.href} className="font-medium text-primary-emphasis underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:inline-flex pointer-coarse:min-h-9 pointer-coarse:items-center pointer-coarse:px-2">
                        Saiba mais
                      </a>
                    )}
                    <button type="button" onClick={() => dismiss(item)} className="text-fg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:min-h-9 pointer-coarse:px-2">
                      Dispensar
                    </button>
                    <span className="ml-auto text-fg-subtle" aria-live="polite">
                      {live.length > 1 ? `${live.length} novidades` : ''}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          )
        })}
    </section>
  )
}
