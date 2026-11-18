import { createPersistentStore, useStore } from '../store'
import type { Snippet, SnippetFile, SnippetMode } from '../types'
import { createId, nowIso } from '~/lib/utils'

export interface PlaygroundDraft {
  title: string
  mode: SnippetMode
  files: SnippetFile[]
  /** The saved snippet or bundled example this draft started from. */
  origin?: { kind: 'snippet' | 'example' | 'component'; id: string }
}

interface SnippetsState {
  items: Snippet[]
  draft: PlaygroundDraft | null
}

export const snippetsStore = createPersistentStore<SnippetsState>({
  key: 'snippets',
  version: 1,
  initial: () => ({ items: [], draft: null }),
  migrate: (data) => {
    const d = data as SnippetsState
    const isFiles = (f: unknown) => Array.isArray(f) && f.every((x) => !!x && typeof x.name === 'string' && typeof x.content === 'string')
    if (!Array.isArray(d?.items)) return undefined
    return {
      items: d.items.filter((s) => !!s && typeof s.id === 'string' && typeof s.title === 'string' && isFiles(s.files)),
      draft: d.draft && isFiles(d.draft.files) ? d.draft : null,
    }
  },
})

export function saveDraft(draft: PlaygroundDraft) {
  snippetsStore.set((s) => ({ ...s, draft }))
}

/** Creates a new snippet, or updates the one the draft came from. Returns its id. */
export function saveSnippet(draft: PlaygroundDraft): string {
  const existingId = draft.origin?.kind === 'snippet' ? draft.origin.id : null
  const state = snippetsStore.getSnapshot().data
  const now = nowIso()
  if (existingId && state.items.some((s) => s.id === existingId)) {
    snippetsStore.set((s) => ({
      ...s,
      items: s.items.map((it) =>
        it.id === existingId ? { ...it, title: draft.title, mode: draft.mode, files: draft.files, updatedAt: now } : it,
      ),
    }))
    return existingId
  }
  const id = createId('snp')
  const snippet: Snippet = { id, title: draft.title, mode: draft.mode, files: draft.files, createdAt: now, updatedAt: now }
  snippetsStore.set((s) => ({ items: [snippet, ...s.items], draft: { ...draft, origin: { kind: 'snippet', id } } }))
  return id
}

export function deleteSnippet(id: string) {
  snippetsStore.set((s) => ({
    items: s.items.filter((it) => it.id !== id),
    draft: s.draft?.origin?.kind === 'snippet' && s.draft.origin.id === id ? { ...s.draft, origin: undefined } : s.draft,
  }))
}

export function useSnippets() {
  return useStore(snippetsStore)
}
