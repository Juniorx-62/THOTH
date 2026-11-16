import { useEffect, useRef, type RefObject } from 'react'
import type { InspectorController } from './controller'
import { OverlayEngine } from './overlay-engine'

/**
 * Mount point for the inspector overlay, rendered inside the preview canvas.
 * The engine draws into the layer directly (no React state per pointer move)
 * and removes every listener when inspecting stops or the page changes.
 */
export function InspectorOverlay({ controller, root }: { controller: InspectorController; root: RefObject<HTMLElement | null> }) {
  const layer = useRef<HTMLDivElement>(null)
  const live = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const l = layer.current
    const r = root.current
    const section = l?.parentElement
    if (!l || !r || !section || !live.current) return
    controller.root = r
    const engine = new OverlayEngine({ layer: l, live: live.current, section, root: r, controller })
    return () => {
      engine.destroy()
      if (controller.root === r) controller.root = null
    }
  }, [controller, root])

  return (
    <>
      <div ref={layer} aria-hidden hidden data-inspector-layer className="pointer-events-none absolute top-0 left-0 z-[9999] overflow-hidden" />
      <div ref={live} aria-live="polite" className="sr-only" />
    </>
  )
}
