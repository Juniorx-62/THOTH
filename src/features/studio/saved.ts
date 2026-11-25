import { useSyncExternalStore } from 'react'
import { sanitizeState, type StudioState } from './model'

/** The studio's saved backgrounds, kept in this browser only (local-first: nothing leaves the device). */
export interface SavedBackground {
  id: string
  name: string
  state: StudioState
  at: number
}

const KEY = 'thoth:studio:v1'
const listeners = new Set<() => void>()
let cache: SavedBackground[] | null = null
const EMPTY: SavedBackground[] = []

function read(): SavedBackground[] {
  if (cache) return cache
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY)
    cache = raw ? (JSON.parse(raw) as SavedBackground[]).filter((b) => b && typeof b.id === 'string').map((b) => ({ ...b, name: String(b.name ?? 'Sem nome'), state: sanitizeState(b.state) })) : []
  } catch {
    cache = []
  }
  return cache
}

function write(next: SavedBackground[]) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage full or blocked: the list still works until the page closes */
  }
  listeners.forEach((l) => l())
}

export const saveBackground = (name: string, state: StudioState) =>
  write([{ id: crypto.randomUUID(), name: name.trim() || 'Sem nome', state, at: Date.now() }, ...read()])
export const removeBackground = (id: string) => write(read().filter((b) => b.id !== id))

export function useSavedBackgrounds() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    read,
    () => EMPTY,
  )
}
