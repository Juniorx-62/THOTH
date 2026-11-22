/**
 * Minimal anchored positioning for tooltips, popovers, menus and listboxes.
 * Fixed positioning + viewport flip/clamp; no dependency.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'

export type Side = 'top' | 'bottom' | 'left' | 'right'
export type Align = 'start' | 'center' | 'end'

export interface FloatingOptions {
  side?: Side
  align?: Align
  offset?: number
  /** Minimum distance from the viewport edge. */
  padding?: number
  /** Make the floating element at least as wide as the anchor. */
  matchWidth?: boolean
}

const opposite: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export function useFloating<A extends HTMLElement = HTMLElement, F extends HTMLElement = HTMLDivElement>(
  open: boolean,
  { side = 'bottom', align = 'center', offset = 6, padding = 8, matchWidth = false }: FloatingOptions = {},
) {
  const anchorRef = useRef<A>(null)
  const floatingRef = useRef<F>(null)
  const [placement, setPlacement] = useState<{ style: CSSProperties; side: Side }>({
    style: { position: 'fixed', top: 0, left: 0, visibility: 'hidden' },
    side,
  })

  const update = useCallback(() => {
    const anchor = anchorRef.current
    const floating = floatingRef.current
    if (!anchor || !floating) return
    const a = anchor.getBoundingClientRect()
    if (matchWidth) floating.style.minWidth = `${a.width}px`
    const w = floating.offsetWidth
    const h = floating.offsetHeight
    const vw = window.innerWidth
    const vh = window.innerHeight
    const fits: Record<Side, boolean> = {
      top: a.top - offset - h >= padding,
      bottom: a.bottom + offset + h <= vh - padding,
      left: a.left - offset - w >= padding,
      right: a.right + offset + w <= vw - padding,
    }
    const s = !fits[side] && fits[opposite[side]] ? opposite[side] : side
    let top: number
    let left: number
    if (s === 'top' || s === 'bottom') {
      top = s === 'top' ? a.top - offset - h : a.bottom + offset
      left = align === 'start' ? a.left : align === 'end' ? a.right - w : a.left + a.width / 2 - w / 2
    } else {
      left = s === 'left' ? a.left - offset - w : a.right + offset
      top = align === 'start' ? a.top : align === 'end' ? a.bottom - h : a.top + a.height / 2 - h / 2
    }
    left = Math.min(Math.max(left, padding), Math.max(padding, vw - w - padding))
    top = Math.min(Math.max(top, padding), Math.max(padding, vh - h - padding))
    setPlacement({ side: s, style: { position: 'fixed', top, left } })
  }, [side, align, offset, padding, matchWidth])

  useIsoLayoutEffect(() => {
    if (!open) return
    update()
    let frame = 0
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', schedule, true)
    window.addEventListener('resize', schedule)
    const ro = new ResizeObserver(schedule)
    if (anchorRef.current) ro.observe(anchorRef.current)
    if (floatingRef.current) ro.observe(floatingRef.current)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule, true)
      window.removeEventListener('resize', schedule)
      ro.disconnect()
    }
  }, [open, update])

  return { anchorRef, floatingRef, style: placement.style, side: placement.side, update }
}

/** Closes on outside pointer down and on Escape; the callback learns which one. */
export function useDismiss(
  open: boolean,
  onDismiss: (reason: 'pointer' | 'escape') => void,
  refs: Array<RefObject<HTMLElement | null>>,
) {
  const latest = useRef(onDismiss)
  latest.current = onDismiss
  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node
      if (refs.some((r) => r.current?.contains(target))) return
      latest.current('pointer')
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        latest.current('escape')
      }
    }
    document.addEventListener('pointerdown', onPointer, true)
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('pointerdown', onPointer, true)
      document.removeEventListener('keydown', onKey, true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
}

/**
 * Where floating layers should be portalled: inside an open modal <dialog>
 * (so they stay above it in the top layer), otherwise <body>. When the anchor
 * sits in a part of the page that pins its own theme (a preview set to light
 * inside a dark app), the layer goes into a `display: contents` wrapper that
 * carries the same data-theme, so it is not drawn in the page's theme instead.
 */
export function portalTarget(anchor: HTMLElement | null): HTMLElement | null {
  if (typeof document === 'undefined') return null
  const dialog = anchor?.closest('dialog[open]') as HTMLElement | null
  if (dialog) return dialog
  const scope = anchor?.closest<HTMLElement>('[data-theme]')
  const theme = scope && scope !== document.documentElement ? scope.dataset.theme : undefined
  if (!theme) return document.body
  let root = document.body.querySelector<HTMLElement>(`:scope > [data-portal-theme="${theme}"]`)
  if (!root) {
    root = document.createElement('div')
    root.dataset.portalTheme = theme
    root.dataset.theme = theme
    root.style.display = 'contents'
    // The layer inherits its text colour from <body> (the page theme): take it from the pinned theme instead.
    root.style.color = 'var(--color-fg)'
    document.body.appendChild(root)
  }
  return root
}
