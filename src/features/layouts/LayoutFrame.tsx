import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from 'react'
import type { PreviewTheme, PreviewViewport } from '~/components/preview/PreviewCanvas'
import { cn } from '~/lib/utils'

const widths: Record<PreviewViewport, number> = { full: 1280, tablet: 768, mobile: 375 }
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * Renders a layout at a real device width and scales it down to fit the
 * available space, so container queries see true widths.
 *
 * The host's height comes from CSS (aspect-ratio capped at `height`), so the
 * box is the right size before hydration. The scale needs a measurement: it is
 * taken synchronously before the first client paint and the frame stays hidden
 * until then, instead of rendering at scale(1) and overflowing the host.
 */
export function LayoutFrame({
  Component,
  viewport = 'full',
  theme,
  height = 640,
  interactive = true,
  className,
}: {
  Component: ComponentType
  viewport?: PreviewViewport
  theme: PreviewTheme
  height?: number
  interactive?: boolean
  className?: string
}) {
  const host = useRef<HTMLDivElement>(null)
  const [available, setAvailable] = useState(0)
  useIsoLayoutEffect(() => {
    const el = host.current
    if (!el) return
    setAvailable(el.getBoundingClientRect().width)
    const ro = new ResizeObserver(([e]) => setAvailable(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const width = widths[viewport]
  const scale = available ? Math.min(1, available / width) : 0

  return (
    <div ref={host} className={cn('relative w-full overflow-hidden', className)} style={{ aspectRatio: `${width} / ${height}`, maxHeight: height }}>
      <div
        data-theme={theme}
        inert={!interactive || undefined}
        className="absolute top-0 left-1/2 overflow-y-auto rounded-lg border border-border-strong bg-background font-sans text-fg shadow-lg"
        style={{
          width,
          height,
          transform: `translateX(-50%) scale(${scale || 1})`,
          transformOrigin: 'top center',
          visibility: scale ? undefined : 'hidden',
        }}
      >
        <Component />
      </div>
    </div>
  )
}
