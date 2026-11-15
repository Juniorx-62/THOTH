import { useEffect, useRef } from 'react'
import { isTypingTarget } from './utils'

/**
 * Keyboard shortcuts.
 *   "mod+k"  → ⌘K on macOS, Ctrl+K elsewhere
 *   "shift+?"
 *   "g d"    → press g, then d within 900 ms (Linear-style sequences)
 */
export type HotkeyMap = Record<string, (e: KeyboardEvent) => void>

export const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

function matchesCombo(combo: string, e: KeyboardEvent): boolean {
  const parts = combo.toLowerCase().split('+')
  const key = parts.pop()!
  const wantMod = parts.includes('mod')
  const wantShift = parts.includes('shift')
  const wantAlt = parts.includes('alt')
  const mod = isMac() ? e.metaKey : e.ctrlKey
  if (wantMod !== mod) return false
  if (wantAlt !== e.altKey) return false
  // "?" and other shifted symbols: only enforce shift when explicitly requested for letters.
  if (wantShift && !e.shiftKey) return false
  if (!wantShift && e.shiftKey && /^[a-z]$/.test(key)) return false
  return e.key.toLowerCase() === key || e.code.toLowerCase() === `key${key}`
}

export function useHotkeys(map: HotkeyMap, options: { enabled?: boolean; allowInInputs?: string[] } = {}) {
  const { enabled = true, allowInInputs = [] } = options
  const mapRef = useRef(map)
  mapRef.current = map
  const pending = useRef<{ key: string; at: number } | null>(null)

  useEffect(() => {
    if (!enabled) return
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return
      const typing = isTypingTarget(e.target)
      for (const [combo, handler] of Object.entries(mapRef.current)) {
        if (typing && !allowInInputs.includes(combo)) continue
        if (combo.includes(' ')) {
          const [first, second] = combo.split(' ')
          const p = pending.current
          if (p && p.key === first && Date.now() - p.at < 900 && matchesCombo(second, e)) {
            pending.current = null
            e.preventDefault()
            handler(e)
            return
          }
          continue
        }
        if (matchesCombo(combo, e)) {
          e.preventDefault()
          handler(e)
          return
        }
      }
      if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.length === 1) {
        pending.current = { key: e.key.toLowerCase(), at: Date.now() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, allowInInputs.join('|')])
}

/** Pass `mac` explicitly from hydrated components — the server can't know the OS. */
export function formatShortcut(combo: string, mac = false): string[] {
  return combo.split(' ').flatMap((step) =>
    step.split('+').map((k) => {
      const key = k.toLowerCase()
      if (key === 'mod') return mac ? '⌘' : 'Ctrl'
      if (key === 'shift') return '⇧'
      if (key === 'alt') return mac ? '⌥' : 'Alt'
      if (key === 'enter') return '↵'
      if (key === 'escape') return 'Esc'
      if (key === 'space') return 'Espaço'
      return k.length === 1 ? k.toUpperCase() : k
    }),
  )
}
