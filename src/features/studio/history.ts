/** Undo and redo for any value. Pure: the page keeps one `History` in state. */
export interface History<T> {
  past: T[]
  present: T
  future: T[]
  /** What the last change was (for merging a slider drag into one step) and when. */
  key: string
  at: number
}

export const LIMIT = 100
/** Changes with the same key closer than this (ms) are one step. */
export const MERGE_MS = 700

export const initHistory = <T>(present: T): History<T> => ({ past: [], present, future: [], key: '', at: 0 })

/** A new value. With a `key`, a quick run of changes with that key becomes a single undo step. */
export function push<T>(h: History<T>, next: T, key = '', now = Date.now()): History<T> {
  if (Object.is(next, h.present)) return h
  if (key && key === h.key && now - h.at < MERGE_MS) return { ...h, present: next, future: [], at: now }
  return { past: [...h.past, h.present].slice(-LIMIT), present: next, future: [], key, at: now }
}

export function undo<T>(h: History<T>): History<T> {
  if (!h.past.length) return h
  const past = h.past.slice(0, -1)
  return { past, present: h.past[h.past.length - 1]!, future: [h.present, ...h.future], key: '', at: 0 }
}

export function redo<T>(h: History<T>): History<T> {
  if (!h.future.length) return h
  const [next, ...future] = h.future
  return { past: [...h.past, h.present], present: next!, future, key: '', at: 0 }
}

export const canUndo = (h: History<unknown>) => h.past.length > 0
export const canRedo = (h: History<unknown>) => h.future.length > 0
