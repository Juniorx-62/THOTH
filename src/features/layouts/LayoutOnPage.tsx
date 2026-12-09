import { useMemo, type ComponentType, type CSSProperties } from 'react'
import type { PreviewTheme, PreviewViewport } from '~/components/preview/PreviewCanvas'
import { ScreenTitleLevel } from '~/catalog/layouts/sections'
import { cn } from '~/lib/utils'

const maxWidth: Record<PreviewViewport, string> = { full: 'max-w-[1280px]', tablet: 'max-w-[768px]', mobile: 'max-w-[375px]' }

/**
 * A screen shown straight on the page, at its natural height: no window with
 * a scroll of its own inside the preview, so there is one scrollbar and the
 * mouse wheel always scrolls the page. The tablet and phone widths are real
 * widths (the screens answer to their own container width), not a scaled
 * picture. For the screens that read as a page (the website sections); an
 * application screen that needs a bounded height keeps the LayoutFrame.
 *
 * `overflow-clip` rounds the corners without making a scroll container, so
 * `position: sticky` inside the screen follows the page.
 */
export function LayoutOnPage({
  Component,
  viewport = 'full',
  theme,
  vars,
  bare = false,
  className,
}: {
  Component: ComponentType
  viewport?: PreviewViewport
  /** Pin a theme for this screen only. Omit to follow the app. */
  theme?: PreviewTheme
  /** Tokens de uma marca (cor, fonte, cantos) aplicados só a esta tela. */
  vars?: CSSProperties
  /** Full screen on the whole width: no edge, corners or shadow. */
  bare?: boolean
  className?: string
}) {
  // Same element on every render: React skips the whole screen when only the frame updates.
  const screen = useMemo(() => <Component />, [Component])
  return (
    <div
      data-theme={theme}
      translate="no"
      style={vars}
      className={cn(
        'relative mx-auto w-full overflow-clip bg-background font-sans text-fg transition-[max-width] duration-300 ease-emphasized',
        bare ? 'max-w-none' : `rounded-lg shadow-lg ${maxWidth[viewport]}`,
        className,
      )}
    >
      <ScreenTitleLevel value="h2">{screen}</ScreenTitleLevel>
      {/* The edge sits above the screen: drawn on the box itself (an inset ring), the screen's own background painted over it and only the corners showed. */}
      {!bare && <span aria-hidden className="pointer-events-none absolute inset-0 z-50 rounded-[inherit] ring-1 ring-border-strong ring-inset" />}
    </div>
  )
}
