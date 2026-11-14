import { useCallback, useEffect, useMemo, useState } from 'react'

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/**
 * Tracks unsaved changes of a form's values against a baseline snapshot.
 *
 *   const { dirty, changed, baseline, commit } = useDirty(values)
 *   // after a successful save: commit()   → current values become the baseline
 *   // to discard:              setValues(baseline)
 */
export function useDirty<T extends Record<string, unknown>>(values: T, initial?: T) {
  const [baseline, setBaseline] = useState<T>(() => structuredClone(initial ?? values))

  const changed = useMemo(
    () => (Object.keys({ ...baseline, ...values }) as Array<keyof T>).filter((k) => !same(values[k], baseline[k])),
    [values, baseline],
  )

  const commit = useCallback((next?: T) => setBaseline(structuredClone(next ?? values)), [values])

  return { dirty: changed.length > 0, changed, baseline, commit }
}

/** Ask before closing or reloading the tab while there are unsaved changes. */
export function useUnsavedChangesWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      // Legacy browsers need a returnValue; the text itself is never shown.
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])
}
