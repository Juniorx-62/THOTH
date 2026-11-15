import { useEffect, useState } from 'react'
import { loadKitDetail, type KitDetail } from '~/catalog/kit'

type State = { status: 'loading'; detail?: undefined; error?: undefined } | { status: 'ready'; detail: KitDetail; error?: undefined } | { status: 'error'; error: Error; detail?: undefined }

/** Loads a kit component's detail (HTML, CSS, JS, API) on demand. */
export function useKitDetail(id: string) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let alive = true
    setState({ status: 'loading' })
    loadKitDetail(id).then(
      (detail) => alive && setState({ status: 'ready', detail }),
      (error: Error) => alive && setState({ status: 'error', error }),
    )
    return () => {
      alive = false
    }
  }, [id, attempt])
  return { ...state, retry: () => setAttempt((n) => n + 1) }
}
