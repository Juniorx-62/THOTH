import { createPersistentStore, useStore } from '../store'
import type { FavoriteEntry, ItemKind } from '../types'
import { nowIso } from '~/lib/utils'

interface FavoritesState {
  items: FavoriteEntry[]
}

export const favoritesStore = createPersistentStore<FavoritesState>({
  key: 'favorites',
  version: 1,
  initial: () => ({ items: [] }),
  migrate: (data) => (Array.isArray((data as FavoritesState)?.items) ? (data as FavoritesState) : undefined),
})

const sameItem = (a: { kind: ItemKind; id: string }, kind: ItemKind, id: string) => a.kind === kind && a.id === id

export function isFavorite(state: FavoritesState, kind: ItemKind, id: string): boolean {
  return state.items.some((f) => sameItem(f, kind, id))
}

/** Toggles and returns the new favourite state. */
export function toggleFavorite(kind: ItemKind, id: string): boolean {
  const was = isFavorite(favoritesStore.getSnapshot().data, kind, id)
  favoritesStore.set((s) => ({
    items: was ? s.items.filter((f) => !sameItem(f, kind, id)) : [{ kind, id, createdAt: nowIso() }, ...s.items],
  }))
  return !was
}

export function removeFavoritesFor(kind: ItemKind, id: string) {
  favoritesStore.set((s) => ({ items: s.items.filter((f) => !sameItem(f, kind, id)) }))
}

export function useFavorites() {
  return useStore(favoritesStore)
}

export function useIsFavorite(kind: ItemKind, id: string): boolean {
  const { data } = useStore(favoritesStore)
  return isFavorite(data, kind, id)
}
