import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type RefObject } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, TableOfContentsIcon as TocIcon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export interface TocItem {
  /** Id of the heading on the page. */
  id: string
  label: string
  /** Heading level: 2 for sections, 3 or 4 for the parts inside them. */
  level?: number
}

export interface TableOfContentsProps {
  items: TocItem[]
  /** The element that scrolls the content. Leave it out to follow the page itself. */
  container?: RefObject<HTMLElement | null>
  /** Height of a fixed header over the content, in px: headings stop just below it. */
  offset?: number
  title?: string
  /** rail: a line with a marker that slides to the current section. highlight: a filled background. */
  variant?: 'rail' | 'highlight'
  /** A button that shows the current section and opens the list. For narrow layouts. */
  collapsible?: boolean
  /** Put #id in the address bar after a click. */
  updateHash?: boolean
  onActiveChange?: (id: string) => void
  className?: string
}

interface TocNode extends TocItem {
  level: number
  children: TocNode[]
}

/** Flat headings → nested lists: a level-3 heading goes under the level-2 before it. */
function nest(items: TocItem[]): TocNode[] {
  const roots: TocNode[] = []
  const stack: TocNode[] = []
  for (const item of items) {
    const node: TocNode = { ...item, level: item.level ?? 2, children: [] }
    while (stack.length && stack[stack.length - 1].level >= node.level) stack.pop()
    ;(stack.length ? stack[stack.length - 1].children : roots).push(node)
    stack.push(node)
  }
  return roots
}

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Table of contents with scrollspy: the section being read is highlighted as
 * you scroll, and a click scrolls smoothly to the heading and moves focus to
 * it. Works with the page or with any scrolling element (`container`).
 */
export function TableOfContents({
  items,
  container,
  offset = 0,
  title = 'Nesta página',
  variant = 'rail',
  collapsible = false,
  updateHash = false,
  onActiveChange,
  className,
}: TableOfContentsProps) {
  const titleId = useId()
  const listId = useId()
  const [active, setActive] = useState(items[0]?.id ?? '')
  const [open, setOpen] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const links = useRef(new Map<string, HTMLAnchorElement>())
  // After a click, keep that section current until the smooth scroll stops.
  const lock = useRef<string | null>(null)
  const unlockTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const itemsKey = items.map((i) => `${i.id}:${i.level ?? 2}`).join('|')
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tree = useMemo(() => nest(items), [itemsKey])

  const armUnlock = () => {
    clearTimeout(unlockTimer.current)
    unlockTimer.current = setTimeout(() => {
      lock.current = null
    }, 160)
  }
  useEffect(() => () => clearTimeout(unlockTimer.current), [])

  const latestChange = useRef(onActiveChange)
  latestChange.current = onActiveChange
  useEffect(() => {
    if (active) latestChange.current?.(active)
  }, [active])

  /* Scrollspy ----------------------------------------------------------------- */
  useEffect(() => {
    const root = container?.current ?? null
    const target: HTMLElement | Window = root ?? window
    let frame = 0

    const compute = () => {
      frame = 0
      if (lock.current || !items.length) return
      let top = 0
      let scale = 1
      let height = window.innerHeight
      let atEnd: boolean
      if (root) {
        const r = root.getBoundingClientRect()
        scale = r.height / root.offsetHeight || 1
        top = r.top
        height = root.clientHeight
        atEnd = root.scrollTop + root.clientHeight >= root.scrollHeight - 2
      } else {
        atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      }
      const y = (id: string) => {
        const el = document.getElementById(id)
        return el ? (el.getBoundingClientRect().top - top) / scale : null
      }
      // A heading becomes current once it passes a line near the top of the view.
      const line = offset + Math.min(height * 0.3, 160)
      let current = items[0].id
      for (const item of items) {
        const pos = y(item.id)
        if (pos === null) continue
        if (pos <= line) current = item.id
        else break
      }
      // Short sections at the end never reach the line: at the bottom, the last visible heading wins.
      if (atEnd) {
        for (let k = items.length - 1; k >= 0; k--) {
          const pos = y(items[k].id)
          if (pos !== null && pos < height) {
            current = items[k].id
            break
          }
        }
      }
      setActive(current)
    }

    const onScroll = () => {
      if (lock.current) return armUnlock()
      if (!frame) frame = requestAnimationFrame(compute)
    }

    compute()
    target.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      target.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey, container, offset])

  /* Marker on the rail ---------------------------------------------------------- */
  const [marker, setMarker] = useState<{ top: number; height: number } | null>(null)
  useIsoLayoutEffect(() => {
    if (variant !== 'rail') return
    const measure = () => {
      const link = links.current.get(active)
      setMarker(link ? { top: link.offsetTop, height: link.offsetHeight } : null)
    }
    measure()
    const list = listRef.current
    if (!list) return
    const ro = new ResizeObserver(measure)
    ro.observe(list)
    return () => ro.disconnect()
  }, [active, variant, open, itemsKey])

  /* Click: smooth scroll, focus the heading ------------------------------------ */
  const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    e.preventDefault()
    lock.current = id
    armUnlock()
    setActive(id)
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth'
    const root = container?.current ?? null
    if (root) {
      const r = root.getBoundingClientRect()
      const scale = r.height / root.offsetHeight || 1
      root.scrollTo({ top: root.scrollTop + (el.getBoundingClientRect().top - r.top) / scale - offset, behavior })
    } else {
      window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - offset, behavior })
    }
    // Keyboard and screen reader users continue reading from the heading.
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
    el.focus({ preventScroll: true })
    if (updateHash) history.replaceState(null, '', `#${id}`)
    if (collapsible) setOpen(false)
  }

  // Ancestors of the current item are shown a little stronger.
  const trail = useMemo(() => {
    const out = new Set<string>()
    const walk = (nodes: TocNode[], path: string[]): boolean =>
      nodes.some((n) => {
        if (n.id === active) {
          path.forEach((p) => out.add(p))
          return true
        }
        return walk(n.children, [...path, n.id])
      })
    walk(tree, [])
    return out
  }, [tree, active])

  const renderList = (nodes: TocNode[], depth: number) => (
    <ul className="flex flex-col gap-px">
      {nodes.map((n) => {
        const isActive = n.id === active
        return (
          <li key={n.id}>
            <a
              href={`#${n.id}`}
              ref={(el) => {
                if (el) links.current.set(n.id, el)
                else links.current.delete(n.id)
              }}
              aria-current={isActive ? 'location' : undefined}
              onClick={(e) => go(e, n.id)}
              style={{ paddingLeft: 12 + depth * 12 }}
              className={cx(
                'block rounded-md py-1 pr-2 leading-5 transition-colors duration-150',
                'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                depth > 0 ? 'text-xs' : 'text-sm',
                isActive ? 'font-medium text-fg' : trail.has(n.id) ? 'text-fg' : 'text-fg-muted hover:text-fg',
                variant === 'highlight' && (isActive ? 'bg-muted' : 'hover:bg-muted/50'),
              )}
            >
              {n.label}
            </a>
            {n.children.length > 0 && renderList(n.children, depth + 1)}
          </li>
        )
      })}
    </ul>
  )

  const list = (
    <div ref={listRef} className="relative">
      {variant === 'rail' && (
        <>
          <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-border" />
          {marker && (
            <span
              aria-hidden
              className="absolute left-0 w-0.5 -translate-x-[0.5px] rounded-full bg-primary transition-[top,height] duration-200 ease-out motion-reduce:transition-none"
              style={{ top: marker.top, height: marker.height }}
            />
          )}
        </>
      )}
      {renderList(tree, 0)}
    </div>
  )

  if (collapsible) {
    const current = items.find((i) => i.id === active)
    return (
      <nav aria-label={title} className={cx('rounded-lg border border-border bg-surface', className)}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          <HugeiconsIcon icon={TocIcon} aria-hidden className="size-4 shrink-0 text-fg-subtle" />
          <span className="shrink-0 text-fg-subtle">
            {title}
            <span className="sr-only">:</span>
          </span>
          <span className="min-w-0 flex-1 truncate font-medium text-fg">{current?.label}</span>
          <HugeiconsIcon icon={ArrowDown01Icon}
            aria-hidden
            className={cx('size-4 shrink-0 text-fg-subtle transition-transform duration-200 motion-reduce:transition-none', open && 'rotate-180')}
          />
        </button>
        {open && (
          <div id={listId} className="max-h-72 overflow-y-auto border-t border-border px-2 py-2">
            {list}
          </div>
        )}
      </nav>
    )
  }

  return (
    <nav aria-labelledby={titleId} className={className}>
      <p id={titleId} className="mb-2.5 flex items-center gap-2 font-mono text-2xs tracking-inscription text-fg-subtle uppercase">
        <HugeiconsIcon icon={TocIcon} aria-hidden className="size-3.5" />
        {title}
      </p>
      {list}
    </nav>
  )
}
