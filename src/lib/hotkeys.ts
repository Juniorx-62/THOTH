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

/*
 * A sequence ("g k") and a single key ("k") can belong to different hook
 * instances: the shell owns "g k", a detail page owns "k". Every instance sees
 * the same keydown, so the key pressed before it is tracked once per event,
 * and a single-key shortcut steps aside when the key completes a sequence that
 * some instance has registered. Without this, whichever listener ran first won.
 */
const sequences = new Map<string, number>()
let lastPress: { key: string; at: number } | null = null
let currentEvent: { event: KeyboardEvent; prev: string | null } | null = null

/** The plain key pressed just before this event (within 900 ms), or null. */
function previousKey(e: KeyboardEvent): string | null {
  if (currentEvent?.event !== e) {
    const p = lastPress
    currentEvent = { event: e, prev: p && Date.now() - p.at < 900 ? p.key : null }
    const plain = !isTypingTarget(e.target) && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.length === 1
    lastPress = plain ? { key: e.key.toLowerCase(), at: Date.now() } : null
  }
  return currentEvent.prev
}

export function useHotkeys(map: HotkeyMap, options: { enabled?: boolean; allowInInputs?: string[] } = {}) {
  const { enabled = true, allowInInputs = [] } = options
  const mapRef = useRef(map)
  mapRef.current = map
  const sequenceKeys = Object.keys(map)
    .filter((combo) => combo.includes(' '))
    .map((combo) => combo.toLowerCase())

  useEffect(() => {
    if (!enabled) return
    for (const s of sequenceKeys) sequences.set(s, (sequences.get(s) ?? 0) + 1)
    const onKey = (e: KeyboardEvent) => {
      const prev = previousKey(e)
      if (e.defaultPrevented || e.isComposing) return
      const typing = isTypingTarget(e.target)
      const completesSequence = prev !== null && sequences.has(`${prev} ${e.key.toLowerCase()}`)
      for (const [combo, handler] of Object.entries(mapRef.current)) {
        if (typing && !allowInInputs.includes(combo)) continue
        if (combo.includes(' ')) {
          const [first, second] = combo.toLowerCase().split(' ')
          if (prev === first && matchesCombo(second, e)) {
            e.preventDefault()
            handler(e)
            return
          }
          continue
        }
        if (completesSequence) continue
        if (matchesCombo(combo, e)) {
          e.preventDefault()
          handler(e)
          return
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      for (const s of sequenceKeys) {
        const n = (sequences.get(s) ?? 1) - 1
        if (n > 0) sequences.set(s, n)
        else sequences.delete(s)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, allowInInputs.join('|'), sequenceKeys.join('|')])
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
