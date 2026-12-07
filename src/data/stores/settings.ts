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
  explanations: true,
}

export const settingsStore = createPersistentStore<Settings>({
  key: 'settings',
  version: 2,
  initial: () => ({ ...defaultSettings }),
  migrate: (data, from) =>
    data && typeof data === 'object' && !Array.isArray(data)
      ? {
          ...sanitizeSettings(data as Record<string, unknown>),
          // v2: long lines wrap by default instead of scrolling sideways.
          ...(from < 2 ? { codeWrap: true } : {}),
        }
      : undefined,
})

const oneOf = <T,>(v: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback)

/** Each saved setting keeps its value only if it is one this version knows; otherwise the default. */
function sanitizeSettings(raw: Record<string, unknown>): Settings {
  const d = defaultSettings
  const bool = (k: 'codeWrap' | 'previewOutline' | 'sidebarCollapsed' | 'autoRunCode' | 'explanations') => (typeof raw[k] === 'boolean' ? (raw[k] as boolean) : d[k])
  return {
    theme: oneOf(raw.theme, ['dark', 'light', 'system'], d.theme),
    motion: oneOf(raw.motion, ['system', 'reduce', 'full'], d.motion),
    previewBackground: oneOf(raw.previewBackground, ['grid', 'plain', 'checker'], d.previewBackground),
    previewScene: oneOf(raw.previewScene, ['scene', 'effect'], d.previewScene),
    codeWrap: bool('codeWrap'),
    previewOutline: bool('previewOutline'),
    sidebarCollapsed: bool('sidebarCollapsed'),
    autoRunCode: bool('autoRunCode'),
    exportTech: oneOf(raw.exportTech, ['react', 'html', null], d.exportTech),
    inspirationView: oneOf(raw.inspirationView, ['grid', 'list'], d.inspirationView),
    explanations: bool('explanations'),
  }
}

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
