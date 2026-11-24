import { BRAND_TOKEN_SET_ID, createBrandTokenSet, isTokenSet, pickTokenSet, type TokenSet } from '../models/token-set'
import { createPersistentStore, useStore } from '../store'
import { createId, nowIso } from '~/lib/utils'

interface TokenSetsState {
  activeId: string
  /** User-created sets. The THOTH brand set is built in and never stored. */
  sets: TokenSet[]
}

export const brandTokenSet = createBrandTokenSet()

export const tokenSetsStore = createPersistentStore<TokenSetsState>({
  key: 'token-sets',
  version: 1,
  initial: () => ({ activeId: BRAND_TOKEN_SET_ID, sets: [] }),
  migrate: (data) => {
    const d = data as TokenSetsState
    if (!Array.isArray(d?.sets)) return undefined
    const sets = d.sets.filter((s) => isTokenSet(s) && typeof s.id === 'string')
    const activeId = typeof d.activeId === 'string' && sets.some((s) => s.id === d.activeId) ? d.activeId : BRAND_TOKEN_SET_ID
    return { activeId, sets }
  },
})

export function allTokenSets(state: TokenSetsState): TokenSet[] {
  return [brandTokenSet, ...state.sets]
}

export function getTokenSet(state: TokenSetsState, id: string): TokenSet {
  return allTokenSets(state).find((s) => s.id === id) ?? brandTokenSet
}

export function setActiveTokenSet(id: string) {
  tokenSetsStore.set((s) => ({ ...s, activeId: id }))
}

export function duplicateTokenSet(source: TokenSet, name?: string): TokenSet {
  const now = nowIso()
  const copy: TokenSet = {
    ...structuredClone(source),
    id: createId('tks'),
    name: name ?? `${source.name} (cópia)`,
    builtIn: false,
    createdAt: now,
    updatedAt: now,
  }
  tokenSetsStore.set((s) => ({ activeId: copy.id, sets: [...s.sets, copy] }))
  return copy
}

export function updateTokenSet(id: string, updater: (set: TokenSet) => TokenSet) {
  if (id === BRAND_TOKEN_SET_ID) return
  tokenSetsStore.set((s) => ({
    ...s,
    sets: s.sets.map((set) => (set.id === id ? { ...updater(set), updatedAt: nowIso() } : set)),
  }))
}

export function deleteTokenSet(id: string) {
  tokenSetsStore.set((s) => ({
    activeId: s.activeId === id ? BRAND_TOKEN_SET_ID : s.activeId,
    sets: s.sets.filter((set) => set.id !== id),
  }))
}

export function importTokenSet(set: TokenSet): TokenSet {
  const now = nowIso()
  const imported: TokenSet = { ...pickTokenSet(set), id: createId('tks'), builtIn: false, createdAt: now, updatedAt: now }
  tokenSetsStore.set((s) => ({ activeId: imported.id, sets: [...s.sets, imported] }))
  return imported
}

export function useTokenSets() {
  return useStore(tokenSetsStore)
}
