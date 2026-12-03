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
  className?: string
}) {
  const host = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const width = widths[viewport]

  useIsoLayoutEffect(() => {
    const box = host.current
    const screen = frame.current
    if (!box || !screen) return
    const fit = (available: number) => {
      const scale = available ? Math.min(1, available / width) : 0
      screen.style.transform = `translateX(-50%) scale(${scale || 1})`
      screen.style.visibility = scale ? 'visible' : 'hidden'
    }
    fit(box.getBoundingClientRect().width)
    const ro = new ResizeObserver(([entry]) => fit(entry.contentRect.width))
    ro.observe(box)
    return () => ro.disconnect()
  }, [width])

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
    <div ref={host} className={cn('relative w-full overflow-hidden', className)} style={{ aspectRatio: `${width} / ${height}`, maxHeight: height }}>
      <div
        ref={frame}
        data-theme={theme}
        translate="no"
        inert={!interactive || undefined}
        className={cn(
          'absolute top-0 left-1/2 rounded-lg bg-background font-sans text-fg shadow-lg ring-1 ring-border-strong ring-inset',
          interactive ? 'overflow-y-auto' : 'still-preview overflow-hidden',
        )}
        style={{ ...vars, width, height, transformOrigin: 'top center', visibility: 'hidden' }}
      >
        {screen}
      </div>
    </div>
  )
}
