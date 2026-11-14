import { useCallback, useEffect, useState } from 'react'
import type { ComponentDefinition } from '~/catalog/types'

/** Live props for a component preview, with variant application and reset. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useComponentProps(def: ComponentDefinition<any>) {
  const [props, setProps] = useState<Record<string, unknown>>(def.defaultProps)
  const [activeVariant, setActiveVariant] = useState<string | null>(null)
  /** Bumps to remount the preview (clears internal demo state). */
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    setProps(def.defaultProps)
    setActiveVariant(null)
    setRevision((r) => r + 1)
  }, [def])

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
