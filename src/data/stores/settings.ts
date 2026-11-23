import { useSyncExternalStore } from 'react'
import { createPersistentStore, useStore } from '../store'
import type { Settings } from '../types'

export const defaultSettings: Settings = {
  theme: 'dark',
  motion: 'system',
  previewBackground: 'grid',
  previewScene: 'scene',
  codeWrap: true,
  previewOutline: false,
  sidebarCollapsed: false,
  autoRunCode: true,
  exportTech: null,
  inspirationView: 'grid',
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

/** Copies the theme where the boot script reads it (before React and the stores load). */
export function mirrorTheme(theme: Settings['theme']) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    /* private mode — theme still applies for this session */
  }
}

export function clearThemeMirror() {
  try {
    localStorage.removeItem(THEME_STORAGE_KEY)
  } catch {
    /* nothing to clear */
  }
}

export function updateSettings(patch: Partial<Settings>) {
  settingsStore.set((s) => ({ ...s, ...patch }))
  if (patch.theme) mirrorTheme(patch.theme)
}

/** Every setting. Re-renders on any change: prefer useSetting for a single value. */
export function useSettings() {
  return useStore(settingsStore)
}

/**
 * One setting. The component re-renders only when this value changes, so
 * toggling the sidebar doesn't re-render everything that reads the theme.
 */
export function useSetting<K extends keyof Settings>(key: K): Settings[K] {
  return useSyncExternalStore(
    settingsStore.subscribe,
    () => settingsStore.getSnapshot().data[key],
    () => settingsStore.getServerSnapshot().data[key],
  )
}

/** Whether the saved settings finished loading ('loading' | 'ready' | 'error'). */
export function useSettingsStatus() {
  return useSyncExternalStore(
    settingsStore.subscribe,
    () => settingsStore.getSnapshot().status,
    () => settingsStore.getServerSnapshot().status,
  )
}
