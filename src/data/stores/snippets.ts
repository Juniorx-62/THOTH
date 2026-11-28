import { createPersistentStore, useStore } from '../store'
import type { Snippet, SnippetFile, SnippetMode } from '../types'
import { createId, nowIso } from '~/lib/utils'

export interface PlaygroundDraft {
  title: string
  mode: SnippetMode
  files: SnippetFile[]
  /**
   * The saved snippet or bundled example this draft started from. For a component, `props` are the
   * ones changed in Propriedades (Área de testes) when the editor was opened from there.
   */
  origin?: { kind: 'snippet' | 'example' | 'component'; id: string; props?: Record<string, unknown> }
  /** Changed by hand since it was loaded or saved: replacing it offers a way back. */
  edited?: boolean
}

interface SnippetsState {
  items: Snippet[]
  draft: PlaygroundDraft | null
}

/**
 * Validates what was read from storage (it may be corrupted or from an older
 * build). A project with no files, an unknown mode or repeated file names
 * would leave the editor stuck or crash it, so those are dropped.
 */
export function migrateSnippets(data: unknown): SnippetsState | undefined {
  const d = data as SnippetsState
  const isFiles = (f: unknown): f is SnippetFile[] =>
    Array.isArray(f) &&
    f.length > 0 &&
    f.every((x) => !!x && typeof x.name === 'string' && typeof x.content === 'string') &&
    new Set(f.map((x) => x.name)).size === f.length
  const isMode = (m: unknown): m is SnippetMode => m === 'react' || m === 'html'
  if (!Array.isArray(d?.items)) return undefined
  const draft = d.draft
  return {
    items: d.items.filter((s) => !!s && typeof s.id === 'string' && typeof s.title === 'string' && isMode(s.mode) && isFiles(s.files)),
    draft: draft && typeof draft === 'object' && isMode(draft.mode) && isFiles(draft.files) ? { ...draft, title: typeof draft.title === 'string' ? draft.title : 'Sem título' } : null,
  }
}

export const snippetsStore = createPersistentStore<SnippetsState>({
  key: 'snippets',
  version: 1,
  initial: () => ({ items: [], draft: null }),
  migrate: migrateSnippets,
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
