import { useEffect, useRef, useState, type ComponentType } from 'react'
import type { PreviewTheme, PreviewViewport } from '~/components/preview/PreviewCanvas'
import { cn } from '~/lib/utils'

const widths: Record<PreviewViewport, number> = { full: 1280, tablet: 768, mobile: 375 }

/**
 * Renders a layout at a real device width and scales it down to fit the
 * available space, so container queries see true widths.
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
  useEffect(() => {
    if (!host.current) return
    const ro = new ResizeObserver(([e]) => setAvailable(e.contentRect.width))
    ro.observe(host.current)
    return () => ro.disconnect()
  }, [])
  const width = widths[viewport]
  const scale = available ? Math.min(1, available / width) : 1

  return (
    <div ref={host} className={cn('relative w-full overflow-hidden', className)} style={{ height: height * scale }}>
      <div
        data-theme={theme}
        inert={!interactive || undefined}
        className="absolute top-0 left-1/2 overflow-y-auto rounded-lg border border-border-strong bg-background font-sans text-fg shadow-lg"
        style={{ width, height, transform: `translateX(-50%) scale(${scale})`, transformOrigin: 'top center' }}
      >
        <Component />
      </div>
    </div>
  )
}
