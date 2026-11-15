import { createPersistentStore, useStore } from '../store'
import type { Settings } from '../types'

export const defaultSettings: Settings = {
  theme: 'dark',
  motion: 'system',
  previewBackground: 'grid',
  codeWrap: true,
  previewOutline: false,
  sidebarCollapsed: false,
  autoRunCode: true,
}

export const settingsStore = createPersistentStore<Settings>({
  key: 'settings',
  version: 2,
  initial: () => ({ ...defaultSettings }),
  migrate: (data, from) =>
    data && typeof data === 'object'
      ? {
          ...defaultSettings,
          ...(data as Partial<Settings>),
          // v2: long lines wrap by default instead of scrolling sideways.
          ...(from < 2 ? { codeWrap: true } : {}),
        }
      : undefined,
})

/** Mirrors the theme to localStorage so the inline boot script can paint without a flash. */
export const THEME_STORAGE_KEY = 'thoth:theme-preference'

export function updateSettings(patch: Partial<Settings>) {
  settingsStore.set((s) => ({ ...s, ...patch }))
  if (patch.theme) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, patch.theme)
    } catch {
      /* private mode — theme still applies for this session */
    }
  }
}

export function useSettings() {
  return useStore(settingsStore)
}
