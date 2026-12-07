import { useEffect, useRef, useState } from 'react'
import { useIsoLayoutEffect } from '~/lib/use-iso-layout-effect'
import { createPortal } from 'react-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, Cancel01Icon } from '@hugeicons/core-free-icons'
import { Badge } from '~/components/ui'
import { cn } from '~/lib/utils'
import type { InspectorController } from './controller'
import { shortLabel } from './describe'
import { InspectorPanel } from './InspectorPanel'
import { formatSize } from './measure'
import { useInspectorState } from './use-inspector'


/**
 * On narrow screens the "Elemento" panel is a bottom sheet that does not block
 * the page: the preview stays visible and tappable above it. A spacer with the
 * sheet's height keeps the end of the page reachable. It opens when an element
 * is picked and closes with Esc (useInspectorEscape, in InspectorPanel).
 */
export function InspectorSheet({ controller, componentName }: { controller: InspectorController; componentName?: string }) {
  const state = useInspectorState(controller)
  // Closed until something is picked: the header alone ("Toque num elemento da prévia") leaves the preview free.
  const [expanded, setExpanded] = useState(false)
  const [height, setHeight] = useState(0)
  const sheet = useRef<HTMLDivElement>(null)
  const el = state.selected && state.selected.isConnected ? state.selected : null

  useIsoLayoutEffect(() => {
    const s = sheet.current
    if (!s) {
      setHeight(0)
      return
    }
    const ro = new ResizeObserver(() => setHeight(s.offsetHeight))
    ro.observe(s)
    setHeight(s.offsetHeight)
    return () => ro.disconnect()
  }, [state.enabled])

  // A new selection opens the sheet and keeps the element above it.
  useEffect(() => {
    if (!el) return
    setExpanded(true)
    const id = requestAnimationFrame(() => {
      const s = sheet.current
      if (!s) return
      const r = el.getBoundingClientRect()
      const top = s.getBoundingClientRect().top
      const header = 64
      if (r.bottom > top - 12) {
        const by = Math.min(r.bottom - top + 12, r.top - header)
        if (by > 0) window.scrollBy({ top: by, behavior: 'auto' })
      }
    })
    return () => cancelAnimationFrame(id)
  }, [el])

  if (!state.enabled || typeof document === 'undefined') return null
  const r = el?.getBoundingClientRect()

  return (
    <>
      <div aria-hidden style={{ height }} />
      {createPortal(
        <div
          ref={sheet}
          role="region"
          aria-label="Inspetor de elementos"
          className="fixed inset-x-0 bottom-0 z-(--z-drawer) flex max-h-[min(58dvh,520px)] flex-col rounded-t-xl border-t border-border-strong bg-surface-overlay pb-[env(safe-area-inset-bottom)] shadow-xl"
        >
          <div className="flex items-center gap-2 border-b border-border py-1.5 pr-2 pl-4">
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-sm font-medium text-fg">
                Elemento
                {state.changes.length > 0 && (
                  <Badge tone="primary">
                    {state.changes.length} {state.changes.length === 1 ? 'alteração' : 'alterações'}
                  </Badge>
                )}
              </p>
              <p className="truncate font-mono text-2xs text-fg-muted">
                {el && r ? `${shortLabel(el, 2)} · ${formatSize(r.width, r.height)}` : 'Toque num elemento da prévia'}
              </p>
            </div>
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((e) => !e)}
              className="inline-flex h-control-sm items-center gap-1 rounded-md px-2 text-xs text-fg-muted hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
            >
              {expanded ? 'Recolher' : 'Abrir'}
              <HugeiconsIcon icon={ArrowDown01Icon} className={cn('size-3.5 transition-transform', !expanded && 'rotate-180')} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => controller.setEnabled(false)}
              aria-label="Fechar o inspetor"
              className="grid size-control-sm place-items-center rounded-md text-fg-muted hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
            >
              <HugeiconsIcon icon={Cancel01Icon} className="size-4" aria-hidden />
            </button>
          </div>
          <div hidden={!expanded} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <InspectorPanel controller={controller} componentName={componentName} compact />
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
