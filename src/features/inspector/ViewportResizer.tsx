import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { DragDropVerticalIcon } from '@hugeicons/core-free-icons'
import { cn } from '~/lib/utils'
import { lockPointerStyle } from '~/components/preview/scrub'

/** Custom preview size set with the resize handles (DevTools device mode). */
export interface FrameSize {
  width?: number
  height?: number
}

export const FRAME_MIN_WIDTH = 200
export const FRAME_MIN_HEIGHT = 120
export const FRAME_MAX = 4000

/** Reads `w`/`h` search params into a frame size (URL input is untrusted). */
export function parseFrameSize(w: unknown, h: unknown): FrameSize | null {
  const num = (v: unknown, min: number) => {
    const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN
    return Number.isFinite(n) && n >= min && n <= FRAME_MAX ? Math.round(n) : undefined
  }
  const width = num(w, FRAME_MIN_WIDTH)
  const height = num(h, FRAME_MIN_HEIGHT)
  return width || height ? { width, height } : null
}

/**
 * Drag handles on the preview frame: the right edge sets the width (the frame
 * is centred, so it grows on both sides and the handle follows the pointer),
 * the corner sets width and height. Double-click a handle to go back to the
 * full width. Rendered inside the frame; it writes the frame's size directly
 * while dragging and reports the result once, at the end.
 */
export function ViewportResizer({
  size,
  onChange,
  onReset,
}: {
  size: FrameSize | null
  onChange: (size: FrameSize) => void
  onReset: () => void
}) {
  const root = useRef<HTMLDivElement>(null)
  const readout = useRef<HTMLDivElement>(null)

  const frame = () => root.current?.parentElement ?? null
  const available = () => {
    const f = frame()
    const section = f?.parentElement
    return section ? section.clientWidth : (f?.getBoundingClientRect().width ?? 1200)
  }

  // What the handles announce: the frame's real size, also at full width (no
  // size chosen yet), and the widest it can get.
  const [measured, setMeasured] = useState<{ width: number; height: number; max: number } | null>(null)
  useEffect(() => {
    const f = root.current?.parentElement
    if (!f) return
    const ro = new ResizeObserver(() => {
      const r = f.getBoundingClientRect()
      const next = { width: Math.round(r.width), height: Math.round(r.height), max: Math.round(available()) }
      setMeasured((m) => (m && m.width === next.width && m.height === next.height && m.max === next.max ? m : next))
    })
    ro.observe(f)
    if (f.parentElement) ro.observe(f.parentElement)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const showReadout = (w: number, h: number) => {
    const r = readout.current
    if (!r) return
    r.hidden = false
    r.textContent = `${Math.round(w)} × ${Math.round(h)}`
  }
  const showCurrent = () => {
    const f = frame()
    if (f) {
      const rect = f.getBoundingClientRect()
      showReadout(rect.width, rect.height)
    }
  }
  const hideReadout = () => {
    if (readout.current) readout.current.hidden = true
  }

  const startDrag = (kind: 'x' | 'xy') => (e: PointerEvent<HTMLDivElement>) => {
    const f = frame()
    if (!f || (e.pointerType === 'mouse' && e.button !== 0)) return
    e.preventDefault()
    const handle = e.currentTarget
    handle.setPointerCapture(e.pointerId)
    const start = f.getBoundingClientRect()
    const x0 = e.clientX
    const y0 = e.clientY
    const max = available()
    let w = start.width
    let h = start.height
    let moved = false
    const unlock = lockPointerStyle(kind === 'x' ? 'ew-resize' : 'nwse-resize')
    f.style.transition = 'none'

    const move = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return
      moved = true
      w = Math.round(Math.min(max, Math.max(FRAME_MIN_WIDTH, start.width + 2 * (ev.clientX - x0))))
      f.style.maxWidth = `${w}px`
      if (kind === 'xy') {
        h = Math.round(Math.min(FRAME_MAX, Math.max(FRAME_MIN_HEIGHT, start.height + (ev.clientY - y0))))
        f.style.height = `${h}px`
      }
      showReadout(w, kind === 'xy' ? h : f.getBoundingClientRect().height)
    }
    const end = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return
      handle.removeEventListener('pointermove', move)
      handle.removeEventListener('pointerup', end)
      handle.removeEventListener('pointercancel', end)
      unlock()
      f.style.transition = ''
      hideReadout()
      if (!moved) return
      // Leave the DOM exactly as React will render it, then report.
      if (kind === 'x' && w >= max - 1 && !size?.height) {
        f.style.maxWidth = ''
        onReset()
      } else {
        f.style.maxWidth = `${w}px`
        if (kind === 'xy') f.style.height = `${h}px`
        onChange({ width: w, height: kind === 'xy' ? h : size?.height })
      }
    }
    handle.addEventListener('pointermove', move)
    handle.addEventListener('pointerup', end)
    handle.addEventListener('pointercancel', end)
  }

  const onKey = (kind: 'x' | 'xy') => (e: KeyboardEvent<HTMLDivElement>) => {
    const f = frame()
    if (!f) return
    const rect = f.getBoundingClientRect()
    const step = e.shiftKey ? 50 : 10
    let w = size?.width ?? Math.round(rect.width)
    let h = size?.height ?? Math.round(rect.height)
    if (e.key === 'ArrowLeft') w -= step
    else if (e.key === 'ArrowRight') w += step
    else if (kind === 'xy' && e.key === 'ArrowUp') h -= step
    else if (kind === 'xy' && e.key === 'ArrowDown') h += step
    else if (e.key === 'Home') w = FRAME_MIN_WIDTH
    else if (e.key === 'End' || e.key === 'Enter' || e.key === 'Escape') {
      if (e.key === 'Escape' && !size) return
      e.preventDefault()
      onReset()
      return
    } else return
    e.preventDefault()
    w = Math.min(available(), Math.max(FRAME_MIN_WIDTH, w))
    h = Math.min(FRAME_MAX, Math.max(FRAME_MIN_HEIGHT, h))
    const height = kind === 'xy' || size?.height ? h : undefined
    onChange({ width: w, height })
    showReadout(w, height ?? rect.height)
  }

  const handleBase =
    'pointer-events-auto absolute touch-none rounded-md border border-border-strong bg-surface-elevated text-fg-subtle shadow-sm transition-colors hover:border-fg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-ring'

  return (
    <div ref={root} data-preview-chrome className="pointer-events-none absolute inset-0 z-[9990]">
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Largura da prévia: arraste, ou use as setas; Enter volta à largura total"
        aria-valuenow={size?.width ?? measured?.width}
        aria-valuemin={FRAME_MIN_WIDTH}
        aria-valuemax={measured?.max}
        aria-valuetext={size?.width ? `${size.width} pixels` : 'largura total'}
        tabIndex={0}
        title="Arraste para mudar a largura. Dois cliques voltam à largura total."
        onPointerDown={startDrag('x')}
        onDoubleClick={onReset}
        onKeyDown={onKey('x')}
        onPointerEnter={showCurrent}
        onPointerLeave={hideReadout}
        onFocus={showCurrent}
        onBlur={hideReadout}
        className={cn(handleBase, 'top-1/2 right-0.5 grid h-12 w-4 -translate-y-1/2 cursor-ew-resize place-items-center pointer-coarse:w-6')}
      >
        <HugeiconsIcon icon={DragDropVerticalIcon} className="size-3.5" aria-hidden />
      </div>
      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label="Largura e altura da prévia: arraste o canto, ou use as setas; Enter volta ao tamanho normal"
        aria-valuenow={size?.height ?? measured?.height}
        aria-valuemin={FRAME_MIN_HEIGHT}
        aria-valuemax={FRAME_MAX}
        aria-valuetext={size?.height ? `${size.width ?? ''} por ${size.height} pixels` : 'altura automática'}
        tabIndex={0}
        title="Arraste o canto para mudar a largura e a altura. Dois cliques voltam ao tamanho normal."
        onPointerDown={startDrag('xy')}
        onDoubleClick={onReset}
        onKeyDown={onKey('xy')}
        onPointerEnter={showCurrent}
        onPointerLeave={hideReadout}
        onFocus={showCurrent}
        onBlur={hideReadout}
        className={cn(handleBase, 'right-0.5 bottom-0.5 size-4 cursor-nwse-resize pointer-coarse:size-6')}
      >
        <svg viewBox="0 0 16 16" className="size-full" aria-hidden>
          <path d="M5 13 13 5M9 13l4-4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      </div>
      <div
        ref={readout}
        hidden
        className="absolute right-6 bottom-1 rounded-md bg-fg px-1.5 py-0.5 font-mono text-2xs whitespace-nowrap text-background shadow-md tabular-nums pointer-coarse:right-8"
      />
    </div>
  )
}
