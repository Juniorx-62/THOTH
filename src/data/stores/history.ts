import { createPersistentStore, useStore } from '../store'
import type { HistoryEntry, ItemKind } from '../types'
import { nowIso } from '~/lib/utils'

interface HistoryState {
  entries: HistoryEntry[]
}

const MAX_ENTRIES = 60

export const historyStore = createPersistentStore<HistoryState>({
  key: 'history',
  version: 1,
  initial: () => ({ entries: [] }),
  migrate: (data) => {
    const entries = (data as HistoryState)?.entries
    return Array.isArray(entries)
      ? {
          entries: entries.filter(
            (e: HistoryEntry) => !!e && typeof e.kind === 'string' && typeof e.id === 'string' && typeof e.viewedAt === 'string',
          ),
        }
      : undefined
  },
})

/** Moves the item to the front of the "recently viewed" list. */
export function recordView(kind: ItemKind, id: string) {
  historyStore.set((s) => {
    const existing = s.entries.find((e) => e.kind === kind && e.id === id)
    const rest = s.entries.filter((e) => !(e.kind === kind && e.id === id))
    const entry: HistoryEntry = { kind, id, viewedAt: nowIso(), count: (existing?.count ?? 0) + 1 }
    return { entries: [entry, ...rest].slice(0, MAX_ENTRIES) }
  })
}

export function clearHistory() {
  historyStore.set({ entries: [] })
}

export function useHistory() {
  return useStore(historyStore)
}
