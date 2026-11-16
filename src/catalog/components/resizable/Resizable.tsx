import {
  Children,
  Fragment,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { DragDropHorizontalIcon, DragDropVerticalIcon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

export interface ResizablePanel {
  id: string
  /** Name for screen readers, also used by the handle, e.g. "Arquivos". */
  label: string
  /** Starting size, in % of the group. */
  defaultSize: number
  /** Smallest size in % (default 10). */
  minSize?: number
  /** Largest size in % (default 90). */
  maxSize?: number
  /** Double-click the handle, press Enter on it or drag far past the minimum to hide this panel. */
  collapsible?: boolean
}

export interface ResizableProps {
  panels: ResizablePanel[]
  /** One child per panel, in the same order. */
  children: ReactNode
  direction?: 'horizontal' | 'vertical'
  /** Controlled sizes in %, one per panel, adding up to 100. */
  sizes?: number[]
  onSizesChange?: (sizes: number[]) => void
  /** % moved by each arrow key on a focused handle. Shift moves twice as much. */
  step?: number
  /** line: a thin line. grip: the line plus a small grab handle. */
  handle?: 'line' | 'grip'
  className?: string
}

const minOf = (p: ResizablePanel) => p.minSize ?? 10
const maxOf = (p: ResizablePanel) => p.maxSize ?? 90

/** Starting sizes, scaled to add up to 100. */
function initialSizes(panels: ResizablePanel[]) {
  const total = panels.reduce((s, p) => s + p.defaultSize, 0) || 1
  return panels.map((p) => (p.defaultSize / total) * 100)
}

/**
 * Moves the boundary between panel i and i + 1 by `delta` %. Each side stays
 * within its limits; a collapsible panel dragged below half its minimum snaps
 * shut, and dragging it open again snaps back to the minimum.
 */
function moveBoundary(start: number[], panels: ResizablePanel[], i: number, delta: number, snap: boolean) {
  const a = panels[i]
  const b = panels[i + 1]
  const pair = start[i] + start[i + 1]
  let sa = start[i] + delta
  let sb = pair - sa
  if (snap && a.collapsible && sa < minOf(a) / 2) {
    sa = 0
    sb = pair
  } else if (snap && b.collapsible && sb < minOf(b) / 2) {
    sb = 0
    sa = pair
  } else {
    const lo = Math.max(minOf(a), pair - maxOf(b))
    const hi = Math.min(maxOf(a), pair - minOf(b))
    sa = clamp(sa, Math.min(lo, hi), hi)
    sb = pair - sa
  }
  const next = [...start]
  next[i] = sa
  next[i + 1] = sb
  return next
}

/**
 * Panels with drag handles, side by side or stacked. Sizes are percentages,
 * so the layout keeps its proportions when the window changes. Each handle
 * is a focusable separator (WAI-ARIA window splitter): arrows resize, Home
 * and End go to the limits, Enter or a double-click collapses and restores.
 */
export function Resizable({
  panels,
  children,
  direction = 'horizontal',
  sizes: controlled,
  onSizesChange,
  step = 5,
  handle = 'grip',
  className,
}: ResizableProps) {
  const base = useId()
  const horizontal = direction === 'horizontal'
  const groupRef = useRef<HTMLDivElement>(null)
  const [inner, setInner] = useState(() => initialSizes(panels))
  // A different number of panels starts over from their default sizes.
  const sizes = controlled ?? (inner.length === panels.length ? inner : initialSizes(panels))
  const [dragging, setDragging] = useState<number | null>(null)
  const drag = useRef<{ index: number; start: number; sizes: number[]; space: number } | null>(null)
  // Size each collapsible panel had before it collapsed, to restore it.
  const restore = useRef<Record<string, number>>({})
  const kids = Children.toArray(children)

  const commit = (next: number[]) => {
    if (!controlled) setInner(next)
    onSizesChange?.(next)
  }

  const panelId = (p: ResizablePanel) => `${base}-${p.id}`

  /* Pointer --------------------------------------------------------------- */
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>, index: number) => {
    if (e.button !== 0) return
    e.preventDefault()
    const group = groupRef.current
    if (!group) return
    // Space shared by the panels, in screen pixels (handles excluded). The
    // pointer moves in screen pixels too, so a scaled frame needs no correction.
    const space = [...group.children]
      .filter((el) => (el as HTMLElement).dataset.panel !== undefined)
      .reduce((s, el) => s + (horizontal ? el.getBoundingClientRect().width : el.getBoundingClientRect().height), 0)
    drag.current = { index, start: horizontal ? e.clientX : e.clientY, sizes: [...sizes], space: space || 1 }
    e.currentTarget.setPointerCapture(e.pointerId)
    e.currentTarget.focus({ preventScroll: true })
    setDragging(index)
    // Keep the resize cursor and stop text selection while the pointer is outside the handle.
    document.documentElement.style.cursor = horizontal ? 'col-resize' : 'row-resize'
    document.documentElement.style.userSelect = 'none'
  }
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const delta = (((horizontal ? e.clientX : e.clientY) - d.start) / d.space) * 100
    const next = moveBoundary(d.sizes, panels, d.index, delta, true)
    // A panel dragged shut remembers its size from before the drag, for Enter / double-click.
    for (const k of [d.index, d.index + 1]) {
      if (next[k] < 0.5 && d.sizes[k] >= 0.5) restore.current[panels[k].id] = d.sizes[k]
    }
    commit(next)
  }
  const resetPage = () => {
    document.documentElement.style.cursor = ''
    document.documentElement.style.userSelect = ''
  }
  const endDrag = () => {
    if (!drag.current) return
    drag.current = null
    setDragging(null)
    resetPage()
  }
  // Unmounted in the middle of a drag: give the page its cursor and text selection back.
  useEffect(
    () => () => {
      if (drag.current) resetPage()
    },
    [],
  )

  /* Collapse ----------------------------------------------------------------- */
  const toggleCollapse = (index: number) => {
    // The handle collapses the panel before it, or the one after it if only that one can.
    const t = panels[index].collapsible ? index : panels[index + 1]?.collapsible ? index + 1 : -1
    if (t < 0) return
    const o = t === index ? index + 1 : index
    const target = panels[t]
    const other = panels[o]
    const pair = sizes[t] + sizes[o]
    const next = [...sizes]
    if (sizes[t] < 0.5) {
      const wanted = clamp(restore.current[target.id] ?? target.defaultSize, minOf(target), maxOf(target))
      next[t] = clamp(wanted, Math.min(minOf(target), pair), Math.max(0, pair - minOf(other)))
      next[o] = pair - next[t]
    } else {
      restore.current[target.id] = sizes[t]
      next[t] = 0
      next[o] = pair
    }
    commit(next)
  }

  /* Keyboard ----------------------------------------------------------------- */
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>, index: number) => {
    const before = panels[index]
    const by = e.shiftKey ? step * 2 : step
    const back = horizontal ? 'ArrowLeft' : 'ArrowUp'
    const forward = horizontal ? 'ArrowRight' : 'ArrowDown'
    let next: number[] | null = null
    if (e.key === back) next = moveBoundary(sizes, panels, index, -by, false)
    else if (e.key === forward) next = moveBoundary(sizes, panels, index, by, false)
    else if (e.key === 'Home') next = moveBoundary(sizes, panels, index, minOf(before) - sizes[index], false)
    else if (e.key === 'End') next = moveBoundary(sizes, panels, index, maxOf(before) - sizes[index], false)
    else if (e.key === 'Enter') {
      e.preventDefault()
      return toggleCollapse(index)
    } else return
    e.preventDefault()
    commit(next)
  }

  return (
    <div
      ref={groupRef}
      data-direction={direction}
      className={cx('flex h-full min-h-0 w-full min-w-0', horizontal ? 'flex-row' : 'flex-col', className)}
    >
      {panels.map((p, i) => {
        const collapsed = sizes[i] < 0.5
        const value = Math.round(sizes[i - 1] ?? 0)
        const prev = panels[i - 1]
        // A handle pushed against the outer edge (its outer panel collapsed) keeps its grip inside the group.
        const edge = i === 1 && sizes[0] < 0.5 ? 'start' : i === panels.length - 1 && sizes[i] < 0.5 ? 'end' : null
        return (
          <Fragment key={p.id}>
            {i > 0 && prev && (
              <div
                role="separator"
                tabIndex={0}
                aria-orientation={horizontal ? 'vertical' : 'horizontal'}
                aria-controls={panelId(prev)}
                aria-label={prev.label}
                aria-valuenow={value}
                aria-valuemin={prev.collapsible ? 0 : minOf(prev)}
                aria-valuemax={maxOf(prev)}
                aria-valuetext={sizes[i - 1] < 0.5 ? `${prev.label}: recolhido` : `${prev.label}: ${value}%`}
                data-dragging={dragging === i - 1 || undefined}
                onPointerDown={(e) => onPointerDown(e, i - 1)}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onLostPointerCapture={endDrag}
                onDoubleClick={() => toggleCollapse(i - 1)}
                onKeyDown={(e) => onKeyDown(e, i - 1)}
                className={cx(
                  'group/handle relative z-10 flex flex-none touch-none items-center justify-center outline-none select-none',
                  horizontal ? 'w-px cursor-col-resize' : 'h-px cursor-row-resize',
                  // Wider invisible hit area, wider still for fingers.
                  "before:absolute before:content-['']",
                  horizontal ? 'before:inset-y-0 before:-inset-x-1.5 pointer-coarse:before:-inset-x-3' : 'before:inset-x-0 before:-inset-y-1.5 pointer-coarse:before:-inset-y-3',
                )}
              >
                <span
                  aria-hidden
                  className={cx(
                    'pointer-events-none absolute bg-border transition-[background-color,width,height] duration-150 motion-reduce:transition-none',
                    horizontal ? 'inset-y-0 left-1/2 w-px -translate-x-1/2' : 'inset-x-0 top-1/2 h-px -translate-y-1/2',
                    'group-hover/handle:bg-primary group-data-dragging/handle:bg-primary',
                    'group-focus-visible/handle:bg-ring',
                    horizontal
                      ? 'group-hover/handle:w-0.5 group-focus-visible/handle:w-[3px] group-data-dragging/handle:w-0.5'
                      : 'group-hover/handle:h-0.5 group-focus-visible/handle:h-[3px] group-data-dragging/handle:h-0.5',
                  )}
                />
                {handle === 'grip' && (
                  <span
                    aria-hidden
                    className={cx(
                      'pointer-events-none relative grid place-items-center rounded-sm border border-border-strong bg-surface-elevated text-fg-subtle shadow-xs transition-colors',
                      'group-hover/handle:text-fg group-focus-visible/handle:border-ring group-focus-visible/handle:text-fg group-data-dragging/handle:text-fg',
                      horizontal ? 'h-6 w-3.5' : 'h-3.5 w-6',
                      edge === 'start' && (horizontal ? 'translate-x-1/2' : 'translate-y-1/2'),
                      edge === 'end' && (horizontal ? '-translate-x-1/2' : '-translate-y-1/2'),
                    )}
                  >
                    {horizontal ? <HugeiconsIcon icon={DragDropVerticalIcon} aria-hidden className="size-3" /> : <HugeiconsIcon icon={DragDropHorizontalIcon} aria-hidden className="size-3" />}
                  </span>
                )}
              </div>
            )}
            <div
              id={panelId(p)}
              data-panel
              data-collapsed={collapsed || undefined}
              aria-label={p.label}
              role="group"
              inert={collapsed}
              className="relative min-h-0 min-w-0 overflow-hidden"
              style={{ flex: `${sizes[i]} 1 0px` }}
            >
              {kids[i]}
            </div>
          </Fragment>
        )
      })}
    </div>
  )
}
