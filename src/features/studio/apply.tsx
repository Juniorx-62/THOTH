import { useEffect, useState } from 'react'
import { sanitizeState, textColor, type StudioState } from './model'
import { Backdrop } from './TestSite'

const KEY = 'thoth:studio:atual'

/** The studio hands its current background to the other pages (the model sites) through this key, in this browser only. */
export function publishCurrent(state: StudioState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage blocked: applying to a site then shows nothing */
  }
}

export function readCurrent(): StudioState | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? sanitizeState(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

/**
 * Lays the studio's background behind a model site, fixed to the window, and
 * makes the site's own page surfaces see-through so it shows. Reads the state
 * after mount (the server cannot know it). `children` is the site.
 */
export function WithStudioBackground({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  const [state, setState] = useState<StudioState | null>(null)
  useEffect(() => setState(enabled ? readCurrent() : null), [enabled])
  if (!enabled || !state) return <>{children}</>
  return (
    <div className="studio-applied relative isolate" style={{ color: textColor(state) }}>
      <style>{`.studio-applied > .studio-applied-site > :is(header, main, footer, section, div, nav) { background: transparent !important; }`}</style>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <Backdrop state={state} />
      </div>
      <div className="studio-applied-site">{children}</div>
    </div>
  )
}
