import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { cn } from '~/lib/utils'
import type { Bounds } from './layout'

/** Size of an element, kept up to date. Zero until measured (and on the server). */
export function useElementSize(el: HTMLElement | null): Bounds {
  const [size, setSize] = useState<Bounds>({ w: 0, h: 0 })
  useEffect(() => {
    if (!el) return
    const read = () => {
      const w = Math.round(el.clientWidth)
      const h = Math.round(el.clientHeight)
      setSize((s) => (s.w === w && s.h === h ? s : { w, h }))
    }
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [el])
  return size
}

interface SplitterProps {
  /** Which way the line runs: `vertical` splits left from right (col-resize), `horizontal` splits top from bottom (row-resize). */
  orientation: 'vertical' | 'horizontal'
  /** Name of the panel whose size the divider controls, e.g. "Editor". */
  label: string
  /** id of the panel it controls. */
  controls: string
  /** Size of the controlled panel, in %. */
  value: number
  min: number
  max: number
  /** Whether the controlled panel is before (left, top) or after (right, bottom) the divider. */
  panel: 'before' | 'after'
  /** Size in px of the workbench along the divider's axis, to turn pixels into %. */
  space: number
  onChange: (value: number) => void
  /** Double-click: back to the default size. */
  onReset: () => void
  onDraggingChange?: (dragging: boolean) => void
  className?: string
  style?: CSSProperties
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

/**
 * Draggable divider (WAI-ARIA window splitter). Pointer and touch drag it; arrows move
 * it (Shift for bigger steps), Home and End go to the controlled panel's smallest and
 * largest size, a double-click restores the default.
 */
export function Splitter({ orientation, label, controls, value, min, max, panel, space, onChange, onReset, onDraggingChange, className, style }: SplitterProps) {
  const vertical = orientation === 'vertical'
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ at: number; value: number } | null>(null)
  const live = useRef({ min, max, space, onChange })
  live.current = { min, max, space, onChange }
  const sign = panel === 'before' ? 1 : -1

  const resetPage = () => {
    document.documentElement.style.cursor = ''
    document.documentElement.style.userSelect = ''
  }
  const end = useCallback(() => {
    if (!drag.current) return
    drag.current = null
    setDragging(false)
    onDraggingChange?.(false)
    resetPage()
  }, [onDraggingChange])

  // Unmounted in the middle of a drag: give the page its cursor and text selection back.
  useEffect(
    () => () => {
      if (drag.current) resetPage()
    },
    [],
  )

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    drag.current = { at: vertical ? e.clientX : e.clientY, value }
    e.currentTarget.setPointerCapture(e.pointerId)
    e.currentTarget.focus({ preventScroll: true })
    setDragging(true)
    onDraggingChange?.(true)
    document.documentElement.style.cursor = vertical ? 'col-resize' : 'row-resize'
    document.documentElement.style.userSelect = 'none'
  }
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    const l = live.current
    if (!d || l.space <= 0) return
    const delta = (((vertical ? e.clientX : e.clientY) - d.at) / l.space) * 100 * sign
    l.onChange(clamp(d.value + delta, l.min, l.max))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2
    const back = vertical ? 'ArrowLeft' : 'ArrowUp'
    const forward = vertical ? 'ArrowRight' : 'ArrowDown'
    let next: number
    if (e.key === back) next = value - step * sign
    else if (e.key === forward) next = value + step * sign
    else if (e.key === 'Home') next = min
    else if (e.key === 'End') next = max
    else if (e.key === 'Enter') {
      e.preventDefault()
      return onReset()
    } else return
    e.preventDefault()
    onChange(clamp(next, min, max))
  }

  const now = Math.round(value)
  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation={vertical ? 'vertical' : 'horizontal'}
      aria-label={`Ajustar o tamanho: ${label}`}
      aria-controls={controls}
      aria-valuenow={now}
      aria-valuemin={Math.round(min)}
      aria-valuemax={Math.round(max)}
      aria-valuetext={`${label}: ${now}% ${vertical ? 'da largura' : 'da altura'}`}
      data-dragging={dragging || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onDoubleClick={onReset}
      onKeyDown={onKeyDown}
      style={style}
      className={cn(
        'group/split relative z-10 touch-none outline-none select-none',
        vertical ? 'cursor-col-resize' : 'cursor-row-resize',
        // A wider invisible hit area around the 1px line, wider still for fingers.
        "before:absolute before:content-['']",
        vertical ? 'before:inset-y-0 before:-inset-x-1.5 pointer-coarse:before:-inset-x-3' : 'before:inset-x-0 before:-inset-y-1.5 pointer-coarse:before:-inset-y-3',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute bg-border transition-[background-color,width,height] duration-150 motion-reduce:transition-none',
          vertical ? 'inset-y-0 left-1/2 w-px -translate-x-1/2' : 'inset-x-0 top-1/2 h-px -translate-y-1/2',
          'group-hover/split:bg-primary group-data-dragging/split:bg-primary group-focus-visible/split:bg-ring',
          vertical ? 'group-hover/split:w-0.5 group-focus-visible/split:w-[3px] group-data-dragging/split:w-0.5' : 'group-hover/split:h-0.5 group-focus-visible/split:h-[3px] group-data-dragging/split:h-0.5',
        )}
      />
    </div>
  )
}
