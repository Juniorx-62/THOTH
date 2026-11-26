import { createPersistentStore, useStore } from '../store'
import { nowIso } from '~/lib/utils'

/** One saved filling of a prompt template: the values the person typed, with a name and a date. */
export interface PromptVersion {
  id: string
  name: string
  values: Record<string, string>
  savedAt: string
}

interface PromptVersionsState {
  /** Template id -> versions, newest first. */
  byTemplate: Record<string, PromptVersion[]>
}

export const MAX_VERSIONS = 10

/** Reads saved or restored data: drops broken entries and keeps only strings in the values. */
export function migratePromptVersions(data: unknown): PromptVersionsState | undefined {
  const raw = (data as PromptVersionsState | null)?.byTemplate
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const byTemplate: Record<string, PromptVersion[]> = {}
  for (const [tpl, list] of Object.entries(raw)) {
    if (!Array.isArray(list)) continue
    const ok = list.filter(isVersion).map((v) => ({ ...v, values: Object.fromEntries(Object.entries(v.values).filter(([, x]) => typeof x === 'string')) }))
    if (ok.length) byTemplate[tpl] = ok.slice(0, MAX_VERSIONS)
  }
  return { byTemplate }
}

function isVersion(v: unknown): v is PromptVersion {
  const p = v as PromptVersion
  return !!p && typeof p.id === 'string' && typeof p.name === 'string' && typeof p.savedAt === 'string' && !!p.values && typeof p.values === 'object' && !Array.isArray(p.values)
}

export const promptVersionsStore = createPersistentStore<PromptVersionsState>({
  key: 'prompt-versions',
  version: 1,
  initial: () => ({ byTemplate: {} }),
  migrate: migratePromptVersions,
})

/** Saves a version; the newest comes first and only the latest MAX_VERSIONS are kept. */
export function savePromptVersion(templateId: string, name: string, values: Record<string, string>): PromptVersion {
  const v: PromptVersion = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name: name.trim().slice(0, 60) || 'Sem nome', values: { ...values }, savedAt: nowIso() }
  promptVersionsStore.set((s) => ({ byTemplate: { ...s.byTemplate, [templateId]: [v, ...(s.byTemplate[templateId] ?? [])].slice(0, MAX_VERSIONS) } }))
  return v
}

export function deletePromptVersion(templateId: string, id: string) {
  promptVersionsStore.set((s) => ({ byTemplate: { ...s.byTemplate, [templateId]: (s.byTemplate[templateId] ?? []).filter((v) => v.id !== id) } }))
}

export function usePromptVersions() {
  return useStore(promptVersionsStore)
}
