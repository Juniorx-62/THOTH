import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { AnimatePresence, MotionConfig, motion, useReducedMotionConfig, type Transition } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, Cancel01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { openDialog } from '../_shared/focus'

export interface CommandItem {
  id: string
  label: string
  /** Second line: what it does or where it leads. */
  description?: string
  /** Id of the group it belongs to (see `groups`). */
  group?: string
  /** An icon (or a small avatar) shown at the start of the row. */
  icon?: ReactNode
  /** More words that also find it: synonyms, old names, English. */
  keywords?: string[]
  /** Short kind at the end of the row: "Página", "Comando"… */
  kind?: string
  /** Keys shown at the end of the row (display only), e.g. ['Ctrl', 'N']. */
  shortcut?: string[]
  /** Runs when the item is chosen; the palette then closes. */
  onSelect?: () => void
}

export interface CommandGroup {
  id: string
  label: string
  icon: ReactNode
}

export interface CommandPaletteProps {
  items: CommandItem[]
  /** Each group becomes a round button next to the field that shows only its items. */
  groups?: CommandGroup[]
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Runs for every chosen item, after the item's own onSelect. */
  onSelect?: (item: CommandItem) => void
  /** Ctrl+K (⌘K on a Mac) opens and closes the palette from anywhere on the page. */
  hotkey?: boolean
  placeholder?: string
  /** Accessible name of the palette and its field. */
  label?: string
  /** Shown when nothing matches. */
  emptyText?: string
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Reduced motion from the OS or from a surrounding <MotionConfig reducedMotion="always">. */
function usePrefersReducedMotion() {
  const config = useReducedMotionConfig()
  const [os, setOs] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setOs(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return os || Boolean(config)
}

/** Wide enough for the group buttons beside the field (otherwise they go under it). */
function useWide() {
  const [wide, setWide] = useState(true)
  useEffect(() => {
    const query = window.matchMedia('(min-width: 640px)')
    const update = () => setWide(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return wide
}

/** Lowercase without accents, so "acao" finds "Ação". */
const fold = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** -1: no match. Otherwise lower is better: the label starts with the search, then a word of it does, then it contains it. */
function rank(item: CommandItem, words: string[]) {
  const label = fold(item.label)
  const text = [label, fold(item.description ?? ''), ...(item.keywords ?? []).map(fold)].join(' ')
  if (!words.every((w) => text.includes(w))) return -1
  const [first] = words
  if (label.startsWith(first)) return 0
  if (label.split(/\s+/).some((w) => w.startsWith(first))) return 1
  return label.includes(first) ? 2 : 3
}

/** Only the newest palette with a hotkey answers it (a page may show several previews). */
const hotkeyOwners: symbol[] = []

/** Morphs the whole shape: a blur, then a sharp alpha cut, so nearby shapes melt together. */
function GooFilter({ id }: { id: string }) {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <filter id={id}>
        <feGaussianBlur in="SourceGraphic" stdDeviation="10" />
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -9" result="goo" />
        <feBlend in="SourceGraphic" in2="goo" />
      </filter>
    </svg>
  )
}

const kbd = 'rounded border border-border bg-background-subtle px-1.5 py-px font-mono text-2xs text-fg-subtle'
const layoutSpring: Transition = { type: 'spring', duration: 0.5, bounce: 0.2 }

/**
 * A command palette in the shape of a big search pill, like Spotlight: it
 * appears over the page with a liquid blur, and the groups pop out of the
 * field as round buttons that filter the results. Type to search (accents
 * and extra words are fine), move with the arrows, Enter runs the item, Esc
 * clears the search and then closes. Ctrl+K (⌘K) toggles it from anywhere.
 */
export function CommandPalette({
  items,
  groups = [],
  open,
  onOpenChange,
  onSelect,
  hotkey = true,
  placeholder = 'Buscar',
  label = 'Paleta de comandos',
  emptyText = 'Nada encontrado',
}: CommandPaletteProps) {
  const still = usePrefersReducedMotion()
  const wide = useWide()
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const gooId = `goo-${uid}`
  const listId = `${uid}-list`
  const optionId = (id: string) => `${uid}-option-${id}`
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState<string | null>(null)
  const [hint, setHint] = useState<string | null>(null)
  const [active, setActive] = useState(0)

  const words = fold(query).split(/\s+/).filter(Boolean)
  const results = useMemo(() => {
    const pool = group ? items.filter((item) => item.group === group) : items
    if (!words.length) return pool
    return pool
      .map((item, index) => ({ item, index, rank: rank(item, words) }))
      .filter((r) => r.rank >= 0)
      .sort((a, b) => a.rank - b.rank || a.index - b.index)
      .map((r) => r.item)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, group, words.join(' ')])
  const listed = words.length > 0 || group !== null
  const current = listed && results.length ? Math.min(active, results.length - 1) : -1
  const groupLabel = groups.find((g) => g.id === group)?.label
  const shownPlaceholder = hint ?? (groupLabel ? `${placeholder} em ${groupLabel.toLowerCase()}` : placeholder)

  // Latest values for the hotkey listener, which is added once.
  const latest = useRef({ open, onOpenChange })
  useEffect(() => {
    latest.current = { open, onOpenChange }
  })
  useEffect(() => {
    if (!hotkey) return
    const me = Symbol('command-palette')
    hotkeyOwners.push(me)
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (hotkeyOwners[hotkeyOwners.length - 1] !== me || e.defaultPrevented) return
      if (e.key.toLowerCase() !== 'k' || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return
      e.preventDefault()
      latest.current.onOpenChange(!latest.current.open)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      hotkeyOwners.splice(hotkeyOwners.indexOf(me), 1)
    }
  }, [hotkey])

  useIsoLayoutEffect(() => {
    const el = dialog.current
    if (!open || !el || el.open) return
    returnFocus.current = document.activeElement as HTMLElement | null
    setQuery('')
    setGroup(null)
    setHint(null)
    setActive(0)
    openDialog(el, () => el.showModal())
  }, [open])

  const finishClose = () => {
    if (!dialog.current?.open) return
    dialog.current.close()
    returnFocus.current?.focus?.()
  }
  // The dialog normally closes when the exit animation ends; frames can be throttled
  // (background tab, low-power mode), and an open modal leaves the page inert.
  useEffect(() => {
    if (open) return
    const t = setTimeout(finishClose, 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Keep the highlighted row in view while moving with the keyboard.
  useEffect(() => {
    if (current < 0) return
    document.getElementById(optionId(results[current].id))?.scrollIntoView({ block: 'nearest' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current])

  const choose = (item: CommandItem) => {
    item.onSelect?.()
    onSelect?.(item)
    onOpenChange(false)
  }
  const pickGroup = (id: string | null) => {
    setGroup(id)
    setActive(0)
    input.current?.focus()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && current >= 0) {
      e.preventDefault()
      const n = results.length
      setActive((current + (e.key === 'ArrowDown' ? 1 : -1) + n) % n)
    } else if (e.key === 'Enter' && current >= 0) {
      e.preventDefault()
      choose(results[current])
    } else if (e.key === 'Escape' && (query || group)) {
      // First Esc clears the search (then the filter); with nothing left, it closes.
      e.preventDefault()
      if (query) setQuery('')
      else setGroup(null)
      setActive(0)
    } else if (e.key === 'Backspace' && !query && group) {
      setGroup(null)
    }
  }

  const goo = `url(#${gooId})`
  const bubbleFrom = (i: number) => (wide ? { x: -64 * (i + 1) } : { y: -48 })
  // Beside the field they slide back into it (and melt in); under it they fade out fast, before the list grows over them.
  const bubbleTo = (i: number) => (wide ? { x: 80 * (groups.length - i - 1) } : { y: -24, opacity: 0, transition: { duration: 0.18 } })

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault()
        onOpenChange(false)
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col items-center overflow-y-auto bg-transparent px-4 pt-[12vh] pb-4 outline-none open:flex backdrop:bg-transparent"
    >
      <MotionConfig reducedMotion={still ? 'always' : 'never'}>
        <GooFilter id={gooId} />
        <AnimatePresence onExitComplete={finishClose}>
          {open && (
            <motion.div
              key="veil"
              aria-hidden
              className="fixed inset-0 bg-background/40 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => onOpenChange(false)}
            />
          )}
          {open && (
            <motion.div
              key="palette"
              className="relative w-full max-w-3xl"
              initial={still ? { opacity: 0 } : { opacity: 0, filter: `blur(20px) ${goo}`, scaleX: 1.3, scaleY: 1.1, y: -10 }}
              animate={still ? { opacity: 1 } : { opacity: 1, filter: `blur(0px) ${goo}`, scaleX: 1, scaleY: 1, y: 0 }}
              exit={still ? { opacity: 0 } : { opacity: 0, filter: `blur(20px) ${goo}`, scaleX: 1.3, scaleY: 1.1, y: 10 }}
              transition={still ? { duration: 0.15 } : { type: 'spring', stiffness: 550, damping: 50 }}
            >
              <div className={`flex gap-4 ${wide ? 'items-start' : 'flex-col items-center gap-3'}`} style={{ filter: goo }}>
                <motion.div
                  layout
                  transition={{ layout: layoutSpring }}
                  style={{ borderRadius: 30 }}
                  className="relative flex w-full min-w-0 flex-1 flex-col overflow-hidden border border-border-strong bg-surface-overlay text-fg shadow-lg"
                >
                  <motion.div layout="position" className="flex h-16 items-center gap-3 px-5 sm:px-6">
                    <HugeiconsIcon icon={Search01Icon} strokeWidth={1.5} aria-hidden className="size-6 shrink-0 text-fg-muted sm:size-7" />
                    {groupLabel && (
                      <span className="flex shrink-0 items-center gap-1 rounded-full bg-muted py-1 pr-1 pl-3 text-sm font-medium">
                        {groupLabel}
                        <button
                          type="button"
                          aria-label={`Tirar o filtro ${groupLabel}`}
                          onClick={() => pickGroup(null)}
                          className="grid size-6 place-items-center rounded-full text-fg-muted hover:bg-surface hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                        >
                          <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" />
                        </button>
                      </span>
                    )}
                    <div className="relative min-w-0 flex-1">
                      {!query && (
                        <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center overflow-hidden text-xl text-fg-muted sm:text-2xl">
                          <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                              key={shownPlaceholder}
                              initial={{ opacity: 0, y: 10, filter: 'blur(5px)' }}
                              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                              exit={{ opacity: 0, y: -10, filter: 'blur(5px)' }}
                              transition={{ duration: 0.2, ease: 'easeOut' }}
                              className="truncate"
                            >
                              {shownPlaceholder}
                            </motion.span>
                          </AnimatePresence>
                        </span>
                      )}
                      <input
                        ref={input}
                        role="combobox"
                        aria-label={label}
                        aria-expanded={listed}
                        aria-controls={listed && results.length ? listId : undefined}
                        aria-autocomplete="list"
                        aria-activedescendant={current >= 0 ? optionId(results[current].id) : undefined}
                        autoComplete="off"
                        spellCheck={false}
                        enterKeyHint="go"
                        value={query}
                        onChange={(e) => {
                          setQuery(e.target.value)
                          setActive(0)
                        }}
                        onKeyDown={onKeyDown}
                        className="relative w-full bg-transparent text-xl outline-none sm:text-2xl"
                      />
                    </div>
                  </motion.div>

                  {listed && (
                    <motion.div layout="position" className="border-t border-border px-2 pt-2 pb-1">
                      {results.length > 0 ? (
                        <ul id={listId} role="listbox" aria-label="Resultados" className="flex max-h-96 flex-col overflow-y-auto">
                          {results.map((item, i) => {
                            const on = i === current
                            return (
                              <motion.li
                                key={item.id}
                                id={optionId(item.id)}
                                role="option"
                                aria-selected={on}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: Math.min(i, 8) * 0.04, duration: 0.2, ease: 'easeOut' }}
                                onPointerMove={() => i !== current && setActive(i)}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => choose(item)}
                                className={`flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 ${on ? 'bg-muted shadow-sm' : ''}`}
                              >
                                <span aria-hidden className="grid size-9 shrink-0 place-items-center text-fg [&_img]:size-8 [&_img]:rounded-full [&_svg]:size-5">
                                  {item.icon}
                                </span>
                                <span className="flex min-w-0 flex-1 flex-col">
                                  <span className="truncate text-md font-medium">{item.label}</span>
                                  {item.description && <span className="truncate text-xs text-fg-muted">{item.description}</span>}
                                </span>
                                {item.shortcut && (
                                  <span aria-hidden className="hidden shrink-0 items-center gap-1 sm:flex">
                                    {item.shortcut.map((key) => (
                                      <kbd key={key} className={kbd}>
                                        {key}
                                      </kbd>
                                    ))}
                                  </span>
                                )}
                                {item.kind && <span className="hidden shrink-0 text-xs text-fg-subtle sm:block">{item.kind}</span>}
                                <HugeiconsIcon
                                  icon={ArrowRight01Icon}
                                  aria-hidden
                                  className={`size-4 shrink-0 text-fg-muted transition-opacity ${on ? 'opacity-100' : 'opacity-0'}`}
                                />
                              </motion.li>
                            )
                          })}
                        </ul>
                      ) : (
                        <p className="px-3 py-6 text-center text-sm text-fg-muted">
                          {query ? `${emptyText} para “${query.trim()}”.` : `${emptyText} em ${groupLabel?.toLowerCase()}.`}
                        </p>
                      )}
                      <p aria-hidden className="mt-1 flex items-center justify-between gap-4 border-t border-border px-2 py-2 text-2xs text-fg-subtle pointer-coarse:hidden">
                        <span className="flex items-center gap-1">
                          <kbd className={kbd}>↑</kbd>
                          <kbd className={kbd}>↓</kbd> navegar <kbd className={`${kbd} ml-2`}>Enter</kbd> abrir
                        </span>
                        <span className="flex items-center gap-1">
                          <kbd className={kbd}>Esc</kbd> {query ? 'limpar' : group ? 'tirar o filtro' : 'fechar'}
                        </span>
                      </p>
                    </motion.div>
                  )}
                </motion.div>

                {groups.length > 0 && (
                  <div className={`relative flex shrink-0 ${wide ? 'gap-4' : 'gap-3'}`}>
                    <AnimatePresence mode="popLayout">
                      {!query &&
                        groups.map((g, i) => {
                          const pressed = group === g.id
                          return (
                            <motion.button
                              key={g.id}
                              type="button"
                              layout
                              aria-label={g.label}
                              aria-pressed={pressed}
                              initial={{ scale: 0.7, ...bubbleFrom(i) }}
                              animate={{ scale: 1, x: 0, y: 0 }}
                              exit={{ scale: 0.7, ...bubbleTo(i) }}
                              transition={{ type: 'spring', duration: 0.8, bounce: 0.2, delay: i * 0.05 }}
                              onPointerEnter={() => setHint(g.label)}
                              onPointerLeave={() => setHint(null)}
                              onFocus={() => setHint(g.label)}
                              onBlur={() => setHint(null)}
                              onClick={() => pickGroup(pressed ? null : g.id)}
                              className={`grid shrink-0 place-items-center rounded-full border border-border-strong shadow-md transition-[color,background-color,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-6 sm:[&_svg]:size-7 ${
                                wide ? 'size-16' : 'size-12'
                              } ${pressed ? 'bg-primary text-primary-fg' : 'bg-surface-overlay text-fg-muted hover:text-fg hover:shadow-lg'}`}
                            >
                              {g.icon}
                            </motion.button>
                          )
                        })}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <p aria-live="polite" className="sr-only">
          {open && listed ? (results.length ? `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}` : emptyText) : ''}
        </p>
      </MotionConfig>
    </dialog>
  )
}

export interface CommandPaletteTriggerProps {
  onClick: () => void
  label?: string
  /** Shows the Ctrl K (⌘K) hint. */
  shortcut?: boolean
  className?: string
}

/** A search-like button that opens the palette, with the shortcut beside it. */
export function CommandPaletteTrigger({ onClick, label = 'Buscar…', shortcut = true, className = '' }: CommandPaletteTriggerProps) {
  const [mac, setMac] = useState(false)
  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.userAgent)), [])
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      aria-keyshortcuts={shortcut ? (mac ? 'Meta+K' : 'Control+K') : undefined}
      className={`inline-flex h-11 w-full max-w-xs items-center gap-2 rounded-full border border-border-strong bg-surface px-4 text-sm text-fg-muted shadow-sm transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${className}`}
    >
      <HugeiconsIcon icon={Search01Icon} aria-hidden className="size-4" />
      <span className="flex-1 text-left">{label}</span>
      {shortcut && <kbd className={`${kbd} pointer-coarse:hidden`}>{mac ? '⌘ K' : 'Ctrl K'}</kbd>}
    </button>
  )
}
