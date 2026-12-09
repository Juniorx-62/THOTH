import { useEffect, useMemo, useRef, type ComponentType, type CSSProperties } from 'react'
import { useIsoLayoutEffect } from '~/lib/use-iso-layout-effect'
import type { PreviewTheme, PreviewViewport } from '~/components/preview/PreviewCanvas'
import { cn } from '~/lib/utils'

const widths: Record<PreviewViewport, number> = { full: 1280, tablet: 768, mobile: 375 }

/**
 * Renders a layout at a real device width and scales it down to fit the
 * available space, so container queries see true widths.
 *
 * The host's height comes from CSS (aspect-ratio capped at `height`), so the
 * box is the right size before hydration. The scale needs a measurement: it is
 * taken synchronously before the first client paint and the frame stays hidden
 * until then, instead of rendering at scale(1) and overflowing the host.
 *
 * Resizes (window, sidebar opening and closing) write the scale straight to
 * the DOM: the screen inside never re-renders while its box changes size.
 * Without `theme` the frame follows the app theme by inheritance, so a theme
 * switch doesn't re-render it either.
 */
export function LayoutFrame({
  Component,
  viewport = 'full',
  theme,
  height = 640,
  vars,
  interactive = true,
  fill = false,
  className,
}: {
  Component: ComponentType
  viewport?: PreviewViewport
  /** Pin a theme for this screen only. Omit to follow the app. */
  theme?: PreviewTheme
  height?: number
  /** Tokens de uma marca (cor, fonte, cantos) aplicados só a esta tela. */
  vars?: CSSProperties
  /** false: a still picture (galleries) — not focusable, no scrolling inside. */
  interactive?: boolean
  /**
   * Full screen: the host fills its parent and the screen takes all of its height, at the real width of the
   * device picked (the whole width on "full"), with no scaling, so nothing is cropped or left off-centre.
   */
  fill?: boolean
  className?: string
}) {
  const host = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const width = widths[viewport]

  useIsoLayoutEffect(() => {
    const box = host.current
    const screen = frame.current
    if (!box || !screen) return
    if (fill) {
      screen.style.transform = 'translateX(-50%)'
      screen.style.visibility = 'visible'
      // On a screen barely wider than the device picked (a 412 px phone showing the 375 px one), the thin
      // margins only read as a broken edge: the screen takes the whole width.
      const snug = (available: number) => {
        const whole = viewport === 'full' || available < width + 160
        screen.style.width = whole ? '100%' : `${width}px`
        screen.dataset.edge = whole ? 'none' : 'ring'
      }
      snug(box.getBoundingClientRect().width)
      const ro = new ResizeObserver(([entry]) => snug(entry.contentRect.width))
      ro.observe(box)
      return () => ro.disconnect()
    }
    const fit = (available: number) => {
      const scale = available ? Math.min(1, available / width) : 0
      screen.style.transform = `translateX(-50%) scale(${scale || 1})`
      screen.style.visibility = scale ? 'visible' : 'hidden'
    }
    fit(box.getBoundingClientRect().width)
    const ro = new ResizeObserver(([entry]) => fit(entry.contentRect.width))
    ro.observe(box)
    return () => ro.disconnect()
  }, [width, fill, viewport])

  // A página já tem o seu título principal: para o leitor de tela, o `h1` da tela de exemplo é nível 2.
  useEffect(() => {
    const screen = frame.current
    if (!screen) return
    const demote = () => screen.querySelectorAll('h1:not([aria-level])').forEach((h) => h.setAttribute('aria-level', '2'))
    demote()
    const mo = new MutationObserver(demote)
    mo.observe(screen, { childList: true, subtree: true })
    return () => mo.disconnect()
  }, [])

  // Same element on every render: React skips the whole screen when only the frame updates.
  const screen = useMemo(() => <Component />, [Component])

  return (
    <div
      ref={host}
      className={cn('relative w-full overflow-hidden', fill ? 'h-full' : 'mx-auto rounded-lg shadow-lg', className)}
      // Never wider than the screen it holds, so the edge drawn below always hugs the screen.
      style={fill ? undefined : { aspectRatio: `${width} / ${height}`, maxHeight: height, maxWidth: width }}
    >
      <div
        ref={frame}
        data-theme={theme}
        translate="no"
        inert={!interactive || undefined}
        className={cn(
          'absolute top-0 left-1/2 bg-background font-sans text-fg',
          fill && 'data-[edge=ring]:ring-1 data-[edge=ring]:ring-border-strong',
          interactive ? 'overflow-y-auto' : 'still-preview overflow-hidden',
        )}
        style={{
          ...vars,
          width: fill ? (viewport === 'full' ? '100%' : `min(100%, ${width}px)`) : width,
          height: fill ? '100%' : height,
          transformOrigin: 'top center',
          visibility: 'hidden',
        }}
      >
        {screen}
      </div>
      {/* The edge sits above the screen: drawn on the screen itself (an inset ring), its own background painted over it and only the corners showed. */}
      {!fill && <span aria-hidden className="pointer-events-none absolute inset-0 z-10 rounded-lg ring-1 ring-border-strong ring-inset" />}
    </div>
  )
}
