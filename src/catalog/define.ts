import { useEffect, useState } from 'react'
import type { AnimationDefinition, ComponentDefinition, ControlOption, LayoutDefinition } from './types'

/** Identity helpers — give definitions full type inference for their props. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function defineComponent<P extends Record<string, any>>(def: ComponentDefinition<P>): ComponentDefinition<P> {
  return def
}
export const defineAnimation = (def: AnimationDefinition) => def
export const defineLayout = (def: LayoutDefinition) => def

export const options = (...values: string[]): ControlOption[] =>
  values.map((v) => ({ value: v, label: v.charAt(0).toUpperCase() + v.slice(1).replace(/-/g, ' ') }))

/** Token tones for colour controls (rendered as swatches). */
export const toneOptions = (...tones: string[]): ControlOption[] =>
  tones.map((t) => ({ value: t, label: t.charAt(0).toUpperCase() + t.slice(1) }))

/** Local state that resets when the controlling prop changes (preview wrappers). */
export function useSyncedState<T>(value: T) {
  const [state, setState] = useState(value)
  // Compare by content: callers often pass fresh literals ([] / {}) each render.
  const key = JSON.stringify(value)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setState(value), [key])
  return [state, setState] as const
}
