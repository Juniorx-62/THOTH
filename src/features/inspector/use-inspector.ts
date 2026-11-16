import { useEffect, useState, useSyncExternalStore } from 'react'
import { InspectorController, type InspectorState } from './controller'

/** One inspector per page: shared by the canvas overlay and the "Elemento" panel. */
export function useInspectorController(): InspectorController {
  const [controller] = useState(() => new InspectorController())
  // Leaving the page turns inspecting off (listeners go away with the overlay).
  useEffect(() => () => controller.setEnabled(false), [controller])
  return controller
}

export function useInspectorState(controller: InspectorController): InspectorState {
  return useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)
}

/** Only re-renders when inspecting is turned on or off. */
export function useInspecting(controller: InspectorController | undefined): boolean {
  return useSyncExternalStore(
    controller?.subscribe ?? noopSubscribe,
    () => controller?.getSnapshot().enabled ?? false,
    () => false,
  )
}

const noopSubscribe = () => () => {}
