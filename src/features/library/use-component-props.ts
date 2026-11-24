import { useCallback, useState } from 'react'
import type { ComponentDefinition, Control } from '~/catalog/types'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDef = ComponentDefinition<any>

/**
 * Keeps only known props whose type matches the default (URL input is untrusted).
 * A value one of the prop's own options offers is kept too: options are strings,
 * so a numeric default (`columns: 3`) set to "1" comes back from the URL as "1".
 */
export function sanitizeProps(def: AnyDef, input?: Record<string, unknown>): Record<string, unknown> {
  if (!input || typeof input !== 'object') return {}
  return Object.fromEntries(
    Object.entries(input).filter(([k, v]) => {
      if (!(k in def.defaultProps)) return false
      if (!['string', 'number', 'boolean'].includes(typeof v)) return false
      const d = def.defaultProps[k]
      const control = (def.controls as Record<string, Control | undefined>)[k]
      const isOption = !!control && 'options' in control && control.options.some((o) => o.value === v)
      return d === undefined || d === null || typeof d === typeof v || isOption
    }),
  )
}

/** Longest text a prop may carry in the address: a huge URL makes the server answer 431 on reload. */
export const MAX_URL_TEXT = 1500

/** Props that differ from the defaults (primitives only), e.g. for a shareable URL. */
export function changedProps(def: AnyDef, props: Record<string, unknown>): Record<string, unknown> | undefined {
  const entries = Object.entries(props).filter(
    ([k, v]) =>
      ['string', 'number', 'boolean'].includes(typeof v) &&
      !(typeof v === 'string' && v.length > MAX_URL_TEXT) &&
      JSON.stringify(v) !== JSON.stringify(def.defaultProps[k]),
  )
  return entries.length ? Object.fromEntries(entries) : undefined
}

/** Live props for a component preview, with variant application and reset. */
export function useComponentProps(def: AnyDef, initial?: Record<string, unknown>) {
  const [props, setProps] = useState<Record<string, unknown>>(() => ({ ...def.defaultProps, ...sanitizeProps(def, initial) }))
  const [activeVariant, setActiveVariant] = useState<string | null>(null)
  /** Bumps to remount the preview (clears internal demo state). */
  const [revision, setRevision] = useState(0)
  const [loadedFor, setLoadedFor] = useState(def)

  // Switching to another component starts from its defaults plus what the
  // address carries (Back to an earlier configuration brings its props).
  // Adjusted during render (not in an effect), so the new preview never renders
  // once with the previous component's props — a frame that could crash a
  // stricter preview.
  if (loadedFor !== def) {
    setLoadedFor(def)
    setProps({ ...def.defaultProps, ...sanitizeProps(def, initial) })
    setActiveVariant(null)
    setRevision((r) => r + 1)
  }

  const setProp = useCallback((key: string, value: unknown) => {
    setProps((p) => ({ ...p, [key]: value }))
    setActiveVariant(null)
  }, [])

  const applyVariant = useCallback(
    (name: string) => {
      const v = [...def.variants, ...(def.states ?? [])].find((x) => x.name === name)
      if (!v) return
      setProps({ ...def.defaultProps, ...v.props })
      setActiveVariant(name)
    },
    [def],
  )

  const reset = useCallback(() => {
    setProps(def.defaultProps)
    setActiveVariant(null)
    setRevision((r) => r + 1)
  }, [def])

  const changedCount = Object.keys(def.defaultProps).filter(
    (k) => JSON.stringify(props[k]) !== JSON.stringify(def.defaultProps[k]),
  ).length

  return { props, setProp, applyVariant, activeVariant, reset, revision, changedCount }
}
