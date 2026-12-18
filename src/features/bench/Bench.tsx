import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactElement } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Add01Icon, Cursor01Icon, Delete02Icon, HandGrabIcon, Layers01Icon, SlidersHorizontalIcon, ZipIcon, ZoomInIcon, ZoomOutIcon } from '@hugeicons/core-free-icons'
import { components, getComponent } from '~/catalog/components-catalog'
import { findComponentCategory } from '~/catalog/categories'
import { techName } from '~/catalog/define'
import { DropdownMenu, EmptyState, Tooltip } from '~/components/ui'
import { benchStore, clearBench, MAX_ITEMS, toggleBenchLock, useBench } from '~/data/stores/bench'
import { formatShortcut, isMac } from '~/lib/hotkeys'
import { searchItems } from '~/lib/search'
import { useMediaQuery } from '~/lib/use-media-query'
import { cn, isTypingTarget } from '~/lib/utils'
import { addPieces, duplicatePieces, orderPieces, patchPieces, removePieces, reorderPiece, resetPieceSize } from './bench-actions'
import {
  alignPositions,
  boundsOf,
  centerOn,
  clamp,
  clampZoom,
  DEFAULT_W,
  FALLBACK_H,
  fitView,
  gridStep,
  HOME_VIEW,
  intersects,
  loadView,
  MAX_SIZE,
  MIN_H,
  pieceRect,
  resizeRect,
  saveView,
  snapMove,
  snapResize,
  toWorld,
  zoomAt,
  type AlignMode,
  type Guide,
  type Handle,
  type OrderMove,
  type Piece,
  type Rect,
  type View,
} from './bench-model'
import { BenchPiece } from './BenchPiece'
import { LayersPanel, PropertiesPanel, type LayerRow } from './BenchPanels'

type Tool = 'move' | 'hand'
type Sheet = 'layers' | 'props' | null

type Gesture =
  | { type: 'pan'; id: number; sx: number; sy: number; vx: number; vy: number; moved: boolean; tapSelect?: string; tapClear?: boolean }
  | { type: 'marquee'; id: number; sx: number; sy: number; base: string[] }
  | { type: 'move'; id: number; sx: number; sy: number; uid: string; origins: Record<string, { x: number; y: number }>; rect0: Rect; moved: boolean; collapse: boolean }
  | { type: 'resize'; id: number; sx: number; sy: number; uid: string; handle: Handle; rect0: Rect }
  | { type: 'pinch'; startDist: number; startZoom: number; world: { x: number; y: number } }

const getItems = () => benchStore.getSnapshot().data.items as Piece[]
const nameOf = (p: Piece) => p.name ?? getComponent(p.id)?.name ?? p.id
const kindOf = (p: Piece) => getComponent(p.id)?.name ?? p.id
const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((u, i) => u === b[i])
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const SNAP_PX = 6

const HANDLES: Array<{ h: Handle; x: string; y: string; cursor: string }> = [
  { h: 'n', x: '50%', y: '0%', cursor: 'cursor-ns-resize' },
  { h: 's', x: '50%', y: '100%', cursor: 'cursor-ns-resize' },
  { h: 'e', x: '100%', y: '50%', cursor: 'cursor-ew-resize' },
  { h: 'w', x: '0%', y: '50%', cursor: 'cursor-ew-resize' },
  { h: 'nw', x: '0%', y: '0%', cursor: 'cursor-nwse-resize' },
  { h: 'se', x: '100%', y: '100%', cursor: 'cursor-nwse-resize' },
  { h: 'ne', x: '100%', y: '0%', cursor: 'cursor-nesw-resize' },
  { h: 'sw', x: '0%', y: '100%', cursor: 'cursor-nesw-resize' },
]

/**
 * Where a key press happened: 'canvas' (the canvas, a piece frame or the page: arrows and Delete act on
 * the selection), 'frame' (a control of the bench), 'body' (inside a live component: only
 * shortcuts with a modifier, so a component keeps its own keys) or 'none' (typing, a menu, a dialog).
 */
function scopeOf(root: HTMLElement | null, viewport: HTMLElement | null, target: EventTarget | null): 'canvas' | 'frame' | 'body' | 'none' {
  if (isTypingTarget(target) || !(target instanceof Node)) return 'none'
  if (target === document.body || target === document.documentElement) return 'canvas'
  if (!root || !root.contains(target)) return 'none'
  const el = target instanceof Element ? target : target.parentElement
  if (!el) return 'none'
  if (el.closest('[role="dialog"]')) return 'none'
  if (el.closest('[data-piece-body]')) return 'body'
  if (el === viewport || (el.hasAttribute('data-piece') && el === target)) return 'canvas'
  return 'frame'
}

function ToolButton({ label, shortcut, pressed, expanded, disabled, onClick, children, add }: { label: string; shortcut?: string; pressed?: boolean; expanded?: boolean; disabled?: boolean; onClick: () => void; children: ReactElement; add?: boolean }) {
  return (
    <Tooltip content={label} shortcut={shortcut} side="top">
      <button
        type="button"
        data-add={add ? '' : undefined}
        aria-label={label}
        aria-pressed={pressed}
        aria-expanded={expanded}
        aria-keyshortcuts={shortcut}
        disabled={disabled}
        onClick={onClick}
        className="grid size-9 place-items-center rounded-lg text-fg-muted hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40 aria-pressed:bg-accent aria-pressed:text-accent-fg pointer-coarse:size-11"
      >
        {children}
      </button>
    </Tooltip>
  )
}

/**
 * Search box that lists catalog components and puts the chosen one on the bench. A combobox:
 * the arrows move the highlighted option, Enter adds it, Esc closes. It searches like the rest
 * of the app (Portuguese name, English name, code name, tags, synonyms).
 */
function Picker({ onPick, onClose }: { onPick: (id: string) => void; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLUListElement>(null)
  const list = useMemo(
    () =>
      searchItems(components, q, (c) => [
        { value: c.name, weight: 4 },
        { value: [c.term ?? '', techName(c), c.id], weight: 4 },
        { value: c.tags, weight: 2.5 },
        { value: findComponentCategory(c.category)?.name ?? '', weight: 2 },
      ]).slice(0, 40),
    [q],
  )
  useEffect(() => setActive(0), [q])
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])
  const optionId = (i: number) => `bench-pick-${i}`
  return (
    <div
      role="dialog"
      aria-label="Adicionar peça à bancada"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          onClose()
        }
      }}
      className="absolute bottom-16 left-1/2 z-30 flex w-[min(24rem,calc(100%-1.5rem))] -translate-x-1/2 flex-col gap-2 rounded-xl border border-border-strong bg-surface p-2 shadow-lg"
    >
      <input
        autoFocus
        type="search"
        role="combobox"
        aria-expanded="true"
        aria-controls="bench-pick-list"
        aria-autocomplete="list"
        aria-activedescendant={list.length ? optionId(active) : undefined}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            const step = e.key === 'ArrowDown' ? 1 : -1
            setActive((i) => (list.length ? (i + step + list.length) % list.length : 0))
          } else if (e.key === 'Enter' && list[active]) {
            e.preventDefault()
            onPick(list[active].id)
          }
        }}
        aria-label="Buscar componente"
        placeholder="Buscar componente, em português ou inglês…"
        className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-fg outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
      />
      <ul ref={listRef} id="bench-pick-list" role="listbox" aria-label="Componentes" className="max-h-72 overflow-y-auto">
        {list.map((c, i) => (
          <li
            key={c.id}
            id={optionId(i)}
            data-index={i}
            role="option"
            aria-selected={i === active}
            onClick={() => onPick(c.id)}
            onPointerMove={() => setActive(i)}
            className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-sm text-fg aria-selected:bg-muted pointer-coarse:min-h-11"
          >
            <span className="truncate">{c.name}</span>
            <span className="shrink-0 text-xs text-fg-subtle">{findComponentCategory(c.category)?.name}</span>
          </li>
        ))}
        {list.length === 0 && <li className="px-2.5 py-3 text-sm text-fg-muted">Nenhum componente com esse nome. Tente o nome em inglês, como “Tooltip”.</li>}
      </ul>
    </div>
  )
}

export function Bench() {
  const { data, status } = useBench()
  const items = data.items as Piece[]
  const ready = status === 'ready'
  const desktop = useMediaQuery('(min-width: 768px)')

  const rootRef = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const sizeRef = useRef({ w: 0, h: 0 })
  const heights = useRef<Record<string, number>>({})
  const [, bump] = useReducer((n: number) => n + 1, 0)

  const [view, setViewState] = useState<View>(HOME_VIEW)
  const viewRef = useRef<View>(HOME_VIEW)
  const [viewReady, setViewReady] = useState(false)
  const [selected, setSelectedState] = useState<string[]>([])
  const selRef = useRef<string[]>([])
  const [tool, setTool] = useState<Tool>('move')
  const [space, setSpaceState] = useState(false)
  const spaceRef = useRef(false)
  const [guides, setGuides] = useState<Guide[]>([])
  const [marquee, setMarquee] = useState<Rect | null>(null)
  const [dragging, setDragging] = useState<'pan' | 'move' | null>(null)
  const [adding, setAdding] = useState(false)
  const [note, setNote] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [layersOpen, setLayersOpen] = useState(true)
  const [propsOpen, setPropsOpen] = useState(true)
  const [sheet, setSheet] = useState<Sheet>(null)

  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<Gesture | null>(null)
  const anim = useRef<number | null>(null)
  const latest = useRef<{ key: (e: KeyboardEvent) => void; wheel: (e: WheelEvent) => void }>({ key: () => {}, wheel: () => {} })

  const setView = useCallback((v: View) => {
    viewRef.current = v
    setViewState(v)
  }, [])
  const setSelection = useCallback((next: string[]) => {
    selRef.current = next
    setSelectedState(next)
  }, [])
  const setSpace = (on: boolean) => {
    spaceRef.current = on
    setSpaceState(on)
  }
  const cancelAnim = () => {
    if (anim.current !== null) cancelAnimationFrame(anim.current)
    anim.current = null
  }
  const animateTo = (target: View) => {
    cancelAnim()
    const from = viewRef.current
    if (reducedMotion()) return setView(target)
    const t0 = performance.now()
    const step = (now: number) => {
      const t = clamp((now - t0) / 180, 0, 1)
      const e = 1 - Math.pow(1 - t, 3)
      setView({ x: from.x + (target.x - from.x) * e, y: from.y + (target.y - from.y) * e, zoom: from.zoom + (target.zoom - from.zoom) * e })
      anim.current = t < 1 ? requestAnimationFrame(step) : null
    }
    anim.current = requestAnimationFrame(step)
  }

  const onMeasure = useCallback((uid: string, h: number) => {
    if (Math.abs((heights.current[uid] ?? -1) - h) >= 1) {
      heights.current[uid] = h
      bump()
    }
  }, [])
  const rectOf = (p: Piece) => pieceRect(p, heights.current[p.uid])

  // ---- view: first read, saving, size of the canvas ----
  useEffect(() => {
    if (!ready || viewReady) return
    const saved = loadView()
    // A bench saved before the canvas existed only has a zoom: open it where it was, at the same scale.
    setView(saved ? { x: saved.x, y: saved.y, zoom: saved.zoom } : { ...HOME_VIEW, zoom: clampZoom(data.zoom) })
    if (saved) {
      setLayersOpen(saved.layers)
      setPropsOpen(saved.props)
    }
    setViewReady(true)
  }, [ready, viewReady, data.zoom, setView])

  useEffect(() => {
    if (!viewReady) return
    const t = setTimeout(() => saveView({ ...view, layers: layersOpen, props: propsOpen }), 250)
    return () => clearTimeout(t)
  }, [view, layersOpen, propsOpen, viewReady])

  useEffect(() => {
    const el = viewportRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const read = () => {
      sizeRef.current = { w: el.clientWidth, h: el.clientHeight }
    }
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => latest.current.wheel(e)
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  useEffect(() => {
    const down = (e: KeyboardEvent) => latest.current.key(e)
    const up = (e: KeyboardEvent) => e.key === ' ' && setSpace(false)
    const blur = () => setSpace(false)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
      cancelAnim()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // A saved view can point at an empty corner (a smaller screen, a piece removed in another tab): when
  // none of the pieces is on screen at the start, show all of them.
  const checkedOffscreen = useRef(false)
  useEffect(() => {
    if (!viewReady || checkedOffscreen.current || items.length === 0) return
    checkedOffscreen.current = true
    const { w, h } = sizeRef.current
    const v = viewRef.current
    const screen = { x: -v.x / v.zoom, y: -v.y / v.zoom, w: w / v.zoom, h: h / v.zoom }
    const visible = items.filter((p) => !p.hidden)
    if (visible.length && !visible.some((p) => intersects(rectOf(p), screen))) setView(fitView(boundsOf(visible.map(rectOf)), w, h))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewReady, items, setView])

  // Forget selected pieces that were removed (here, in another tab or by a backup).
  useEffect(() => {
    if (!ready) return
    const live = new Set(items.map((i) => i.uid))
    const kept = selRef.current.filter((u) => live.has(u))
    if (kept.length !== selRef.current.length) setSelection(kept)
  }, [items, ready, setSelection])

  useEffect(() => {
    if (!confirmClear) return
    // Long enough to read and reach the button again; leaving it (blur) also cancels.
    const t = setTimeout(() => setConfirmClear(false), 8000)
    return () => clearTimeout(t)
  }, [confirmClear])

  // ---- derived ----
  const byUid = useMemo(() => new Map(items.map((i) => [i.uid, i])), [items])
  const selPieces = selected.map((u) => byUid.get(u)).filter((p): p is Piece => !!p)
  const selSet = useMemo(() => new Set(selected), [selected])
  const bounds = boundsOf(selPieces.map(rectOf))
  const visibleSel = selPieces.filter((p) => !p.hidden)
  const visibleBounds = boundsOf(visibleSel.map(rectOf))
  const panMode = tool === 'hand' || space
  const full = items.length >= MAX_ITEMS
  const pct = Math.round(view.zoom * 100)
  const mac = isMac()
  const sc = (combo: string) => formatShortcut(combo, mac).join('+')

  // ---- actions ----
  const announce = (text: string) => setNote(text)
  const focusViewport = () => viewportRef.current?.focus({ preventScroll: true })

  const fitAll = () => {
    const { w, h } = sizeRef.current
    const rects = getItems().filter((p) => !p.hidden).map(rectOf)
    animateTo(fitView(boundsOf(rects), w, h))
  }
  const fitSelection = () => {
    const { w, h } = sizeRef.current
    const rects = getItems().filter((p) => !p.hidden && selRef.current.includes(p.uid)).map(rectOf)
    if (rects.length) animateTo(fitView(boundsOf(rects), w, h, 72, 2))
  }
  const zoomTo = (zoom: number) => {
    cancelAnim()
    const { w, h } = sizeRef.current
    setView(zoomAt(viewRef.current, zoom, w / 2, h / 2))
  }
  const zoomBy = (factor: number) => zoomTo(viewRef.current.zoom * factor)
  const centerOnPiece = (uid: string) => {
    const p = getItems().find((i) => i.uid === uid)
    if (!p || p.hidden) return
    const r = rectOf(p)
    const { w, h } = sizeRef.current
    const v = viewRef.current
    const fits = r.w * v.zoom <= w - 80 && r.h * v.zoom <= h - 80
    animateTo(fits ? centerOn(r, v.zoom, w, h) : fitView(r, w, h, 48, 1))
  }

  const selectFromLayers = (uid: string, additive: boolean) => {
    if (additive) {
      setSelection(selRef.current.includes(uid) ? selRef.current.filter((u) => u !== uid) : [...selRef.current, uid])
    } else {
      setSelection([uid])
      centerOnPiece(uid)
    }
  }

  const addPiece = (id: string) => {
    const { w, h } = sizeRef.current
    const c = toWorld(viewRef.current, w / 2, h / 2)
    const ids = addPieces([id], { x: c.x - DEFAULT_W / 2, y: c.y - FALLBACK_H / 2 })
    announce(ids ? `Peça adicionada: ${getComponent(id)?.name ?? id}.` : `A bancada aceita até ${MAX_ITEMS} peças.`)
    if (ids) setSelection(ids)
    setAdding(false)
    focusViewport()
  }
  const addExamples = () => {
    const { w, h } = sizeRef.current
    const c = toWorld(viewRef.current, w / 2, h / 2)
    const total = 3 * DEFAULT_W + 2 * 40
    const ids = addPieces(['button', 'text-field', 'switch'], { x: c.x - total / 2, y: c.y - FALLBACK_H / 2 })
    if (!ids) return announce(`A bancada aceita até ${MAX_ITEMS} peças.`)
    setSelection([])
    announce('Três peças de exemplo foram para a bancada.')
    requestAnimationFrame(() => requestAnimationFrame(fitAll))
  }

  const removeSelection = (fromKeyboard: boolean) => {
    const current = getItems().filter((i) => selRef.current.includes(i.uid))
    const doomed = fromKeyboard ? current.filter((i) => !i.locked) : current
    if (doomed.length === 0) {
      if (current.length) announce('Peça travada: destrave para excluir.')
      return
    }
    removePieces(doomed.map((i) => i.uid))
    setSelection(selRef.current.filter((u) => !doomed.some((d) => d.uid === u)))
    announce(doomed.length === 1 ? `${nameOf(doomed[0]!)} removido da bancada.` : `${doomed.length} peças removidas da bancada.`)
    focusViewport()
  }
  const removeOne = useCallback(
    (uid: string) => {
      const p = getItems().find((i) => i.uid === uid)
      if (!p) return
      removePieces([uid])
      setSelection(selRef.current.filter((u) => u !== uid))
      setNote(`${nameOf(p)} removido da bancada.`)
      viewportRef.current?.focus({ preventScroll: true })
    },
    [setSelection],
  )
  const duplicateSelection = () => {
    const want = selRef.current.length
    if (!want) return
    const ids = duplicatePieces(selRef.current)
    if (ids.length === 0) return announce(`A bancada aceita até ${MAX_ITEMS} peças.`)
    setSelection(ids)
    announce(ids.length === 1 ? 'Peça duplicada.' : `${ids.length} peças duplicadas.`)
  }
  const nudge = (dx: number, dy: number) => {
    const patches: Record<string, { x: number; y: number }> = {}
    for (const p of getItems()) if (selRef.current.includes(p.uid) && !p.locked) patches[p.uid] = { x: p.x + dx, y: p.y + dy }
    patchPieces(patches)
  }
  const setBounds = (patch: Partial<Rect>) => {
    if (!bounds) return
    if (selPieces.length === 1) {
      const p = selPieces[0]!
      const next: Partial<Rect> = {}
      if (patch.x !== undefined) next.x = patch.x
      if (patch.y !== undefined) next.y = patch.y
      if (patch.w !== undefined) next.w = patch.w
      if (patch.h !== undefined) next.h = patch.h
      patchPieces({ [p.uid]: next })
      return
    }
    const dx = patch.x !== undefined ? patch.x - bounds.x : 0
    const dy = patch.y !== undefined ? patch.y - bounds.y : 0
    const patches: Record<string, { x: number; y: number }> = {}
    for (const p of selPieces) if (!p.locked) patches[p.uid] = { x: p.x + dx, y: p.y + dy }
    patchPieces(patches)
  }
  const alignSelection = (mode: AlignMode) => {
    const positions = alignPositions(selPieces.map((p) => ({ ...rectOf(p), uid: p.uid })), mode)
    const patches: Record<string, { x: number; y: number }> = {}
    for (const p of selPieces) if (!p.locked && positions[p.uid]) patches[p.uid] = positions[p.uid]!
    patchPieces(patches)
  }
  const orderSelection = (move: OrderMove) => {
    orderPieces(selRef.current, move)
    announce({ front: 'Trazido para a frente.', forward: 'Avançou uma camada.', backward: 'Recuou uma camada.', back: 'Enviado para trás.' }[move])
  }
  const toggleLockSelection = () => {
    const lock = !selPieces.some((p) => p.locked)
    patchPieces(Object.fromEntries(selPieces.map((p) => [p.uid, { locked: lock }])))
    announce(lock ? 'Peças travadas.' : 'Peças destravadas.')
  }
  const toggleHiddenSelection = () => {
    const hide = !selPieces.every((p) => p.hidden)
    patchPieces(Object.fromEntries(selPieces.map((p) => [p.uid, { hidden: hide }])))
  }
  const toggleHiddenOne = (uid: string) => {
    const p = byUid.get(uid)
    if (p) patchPieces({ [uid]: { hidden: !p.hidden } })
  }
  const renameOne = (uid: string, name: string) => patchPieces({ [uid]: { name } })

  // ---- pointer gestures ----
  const local = (e: { clientX: number; clientY: number }) => {
    const r = viewportRef.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const capture = (e: ReactPointerEvent) => {
    try {
      viewportRef.current?.setPointerCapture(e.pointerId)
    } catch {
      // The pointer is already gone (a very quick tap): nothing to capture.
    }
  }
  const othersOf = (skip: ReadonlySet<string> | string[]) => {
    const s = new Set(skip)
    return getItems().filter((p) => !p.hidden && !s.has(p.uid)).map(rectOf)
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!ready) return
    const p = local(e)
    if (e.pointerType === 'touch') pointers.current.set(e.pointerId, p)
    cancelAnim()
    setAdding(false)

    if (e.pointerType === 'touch' && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()] as [{ x: number; y: number }, { x: number; y: number }]
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      gesture.current = { type: 'pinch', startDist: Math.hypot(a.x - b.x, a.y - b.y) || 1, startZoom: viewRef.current.zoom, world: toWorld(viewRef.current, mid.x, mid.y) }
      setGuides([])
      setMarquee(null)
      setDragging('pan')
      capture(e)
      return
    }
    if (gesture.current) return
    const target = e.target as HTMLElement
    // The empty canvas is the element itself; everything else that starts a gesture carries data-hit.
    const onCanvas = target === e.currentTarget
    const hit = onCanvas ? target : target.closest<HTMLElement>('[data-hit]')
    if (!hit || target.closest('button, a, input, select, textarea')) return
    if (e.button !== 0 && e.button !== 1) return

    e.preventDefault()
    capture(e)
    const kind = onCanvas ? 'bg' : hit.dataset.hit
    const uid = hit.dataset.uid
    const wantsPan = panMode || e.button === 1
    const startPan = (extra: { tapSelect?: string; tapClear?: boolean } = {}) => {
      gesture.current = { type: 'pan', id: e.pointerId, sx: p.x, sy: p.y, vx: viewRef.current.x, vy: viewRef.current.y, moved: false, ...extra }
      setDragging('pan')
    }

    if (kind === 'handle' && uid) {
      const piece = getItems().find((i) => i.uid === uid)
      if (!piece || piece.locked) return
      gesture.current = { type: 'resize', id: e.pointerId, sx: p.x, sy: p.y, uid, handle: hit.dataset.handle as Handle, rect0: rectOf(piece) }
      setDragging('move')
      return
    }
    if (kind === 'bg') {
      focusViewport()
      if (wantsPan) return startPan()
      if (e.pointerType === 'touch') return startPan({ tapClear: true })
      if (!e.shiftKey) setSelection([])
      gesture.current = { type: 'marquee', id: e.pointerId, sx: p.x, sy: p.y, base: e.shiftKey ? selRef.current : [] }
      return
    }
    if ((kind === 'shield' || kind === 'move') && uid) {
      if (wantsPan) return startPan()
      const cur = selRef.current
      if (e.pointerType === 'touch' && !cur.includes(uid)) return startPan({ tapSelect: uid })
      const additive = e.shiftKey || e.ctrlKey || e.metaKey
      let next = cur
      if (additive) {
        next = cur.includes(uid) ? cur.filter((u) => u !== uid) : [...cur, uid]
        setSelection(next)
        if (!next.includes(uid)) {
          gesture.current = null
          focusViewport()
          return
        }
      } else if (!cur.includes(uid)) {
        next = [uid]
        setSelection(next)
      }
      hit.closest<HTMLElement>('[data-piece]')?.focus({ preventScroll: true })
      const movable = getItems().filter((i) => next.includes(i.uid) && !i.locked)
      const origins: Record<string, { x: number; y: number }> = {}
      for (const i of movable) origins[i.uid] = { x: i.x, y: i.y }
      const rect0 = boundsOf(movable.map(rectOf)) ?? { x: 0, y: 0, w: 0, h: 0 }
      gesture.current = { type: 'move', id: e.pointerId, sx: p.x, sy: p.y, uid, origins, rect0, moved: false, collapse: !additive && cur.length > 1 }
      if (movable.length === 0) setDragging(null)
    }
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = local(e)
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, p)
    const g = gesture.current
    if (!g) return
    const v = viewRef.current

    if (g.type === 'pinch') {
      const pts = [...pointers.current.values()]
      if (pts.length < 2) return
      const [a, b] = pts as [{ x: number; y: number }, { x: number; y: number }]
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      const zoom = clampZoom(g.startZoom * (Math.hypot(a.x - b.x, a.y - b.y) / g.startDist))
      setView({ x: mid.x - g.world.x * zoom, y: mid.y - g.world.y * zoom, zoom })
      return
    }
    if (g.id !== e.pointerId) return
    const slop = e.pointerType === 'touch' ? 6 : 3

    if (g.type === 'pan') {
      if (!g.moved && Math.hypot(p.x - g.sx, p.y - g.sy) < slop) return
      g.moved = true
      setView({ ...v, x: g.vx + (p.x - g.sx), y: g.vy + (p.y - g.sy) })
    } else if (g.type === 'marquee') {
      const r = { x: Math.min(g.sx, p.x), y: Math.min(g.sy, p.y), w: Math.abs(p.x - g.sx), h: Math.abs(p.y - g.sy) }
      if (r.w < slop && r.h < slop && !marquee) return
      setMarquee(r)
      const wr = { x: (r.x - v.x) / v.zoom, y: (r.y - v.y) / v.zoom, w: r.w / v.zoom, h: r.h / v.zoom }
      const hits = getItems().filter((i) => !i.hidden && intersects(rectOf(i), wr)).map((i) => i.uid)
      const next = [...new Set([...g.base, ...hits])]
      if (!sameList(next, selRef.current)) setSelection(next)
    } else if (g.type === 'move') {
      const ids = Object.keys(g.origins)
      if (ids.length === 0) return
      if (!g.moved && Math.hypot(p.x - g.sx, p.y - g.sy) < slop) return
      g.moved = true
      setDragging('move')
      let dx = (p.x - g.sx) / v.zoom
      let dy = (p.y - g.sy) / v.zoom
      let found: Guide[] = []
      if (!e.altKey) {
        const s = snapMove({ ...g.rect0, x: g.rect0.x + dx, y: g.rect0.y + dy }, othersOf(ids), SNAP_PX / v.zoom)
        dx += s.dx
        dy += s.dy
        found = s.guides
      }
      const patches: Record<string, { x: number; y: number }> = {}
      for (const id of ids) patches[id] = { x: g.origins[id]!.x + dx, y: g.origins[id]!.y + dy }
      patchPieces(patches)
      setGuides(found)
    } else if (g.type === 'resize') {
      const dx = (p.x - g.sx) / v.zoom
      const dy = (p.y - g.sy) / v.zoom
      let r = resizeRect(g.rect0, g.handle, dx, dy)
      let found: Guide[] = []
      if (e.shiftKey && g.handle.length === 2) {
        const h = clamp(r.w / (g.rect0.w / g.rect0.h), MIN_H, MAX_SIZE)
        r = { ...r, h, y: g.handle.includes('n') ? g.rect0.y + g.rect0.h - h : g.rect0.y }
      } else if (!e.altKey) {
        const s = snapResize(r, g.handle, othersOf([g.uid]), SNAP_PX / v.zoom)
        r = s.rect
        found = s.guides
      }
      patchPieces({ [g.uid]: { x: r.x, y: r.y, w: r.w, h: r.h } })
      setGuides(found)
    }
  }

  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId)
    const g = gesture.current
    if (!g) return
    if (g.type === 'pinch') {
      if (pointers.current.size < 2) {
        gesture.current = null
        setDragging(null)
      }
      return
    }
    if (g.id !== e.pointerId) return
    gesture.current = null
    setGuides([])
    setMarquee(null)
    setDragging(null)
    if (e.type !== 'pointerup') return
    if (g.type === 'pan' && !g.moved) {
      if (g.tapSelect) setSelection([g.tapSelect])
      else if (g.tapClear) setSelection([])
    } else if (g.type === 'move' && !g.moved && g.collapse) setSelection([g.uid])
  }

  // Updated after every render so the window listeners always see current values.
  useEffect(() => {
    latest.current = {
      wheel: (e) => {
        if (!ready) return
        e.preventDefault()
        cancelAnim()
        const el = viewportRef.current!
        const r = el.getBoundingClientRect()
        const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? r.height : 1
        const v = viewRef.current
        if (e.ctrlKey || e.metaKey) {
          const d = clamp(e.deltaY * unit, -50, 50)
          setView(zoomAt(v, v.zoom * Math.exp(-d * 0.01), e.clientX - r.left, e.clientY - r.top))
        } else {
          let dx = e.deltaX * unit
          let dy = e.deltaY * unit
          if (e.shiftKey && dx === 0) {
            dx = dy
            dy = 0
          }
          setView({ ...v, x: v.x - dx, y: v.y - dy })
        }
      },
      key: (e) => {
        if (e.defaultPrevented || e.isComposing || !ready) return
        const scope = scopeOf(rootRef.current, viewportRef.current, e.target)
        if (scope === 'none') return
        const mod = e.ctrlKey || e.metaKey
        const k = e.key
        const lower = k.toLowerCase()
        if (mod && !e.altKey) {
          if (k === '=' || k === '+') zoomBy(1.25)
          else if (k === '-' || k === '_') zoomBy(0.8)
          else if (e.code === 'Digit0' || e.code === 'Numpad0') zoomTo(1)
          else if (lower === 'd') duplicateSelection()
          else if (lower === 'a' && scope !== 'body') setSelection(getItems().filter((p) => !p.hidden).map((p) => p.uid))
          else if (e.code === 'BracketRight' || e.code === 'BracketLeft') orderSelection(e.code === 'BracketRight' ? (e.shiftKey ? 'front' : 'forward') : e.shiftKey ? 'back' : 'backward')
          else return
          e.preventDefault()
          return
        }
        if (e.shiftKey && !e.altKey) {
          if (e.code === 'Digit1') fitAll()
          else if (e.code === 'Digit2') fitSelection()
          else if (e.code === 'Digit0') zoomTo(1)
          else return
          e.preventDefault()
          return
        }
        if (scope === 'body' || e.altKey) return
        if (lower === 'v') return setTool('move')
        if (lower === 'h') return setTool('hand')
        if (k === 'Escape') {
          if (selRef.current.length) setSelection([])
          return
        }
        if (scope !== 'canvas') return
        if (k === ' ') {
          e.preventDefault()
          if (!e.repeat) setSpace(true)
        } else if (k === 'Delete' || k === 'Backspace') {
          e.preventDefault()
          removeSelection(true)
        } else if (k.startsWith('Arrow')) {
          e.preventDefault()
          const s = e.shiftKey ? 10 : 1
          nudge(k === 'ArrowLeft' ? -s : k === 'ArrowRight' ? s : 0, k === 'ArrowUp' ? -s : k === 'ArrowDown' ? s : 0)
        }
      },
    }
  })

  // ---- screen geometry for the overlay ----
  const sr = (r: Rect) => ({ left: r.x * view.zoom + view.x, top: r.y * view.zoom + view.y, width: r.w * view.zoom, height: r.h * view.zoom })
  const showHandles = visibleSel.length === 1 && !visibleSel[0]!.locked && !panMode
  const selBox = visibleBounds ? sr(visibleBounds) : null
  const step = gridStep(view.zoom)

  const rows: LayerRow[] = [...items].reverse().map((p) => ({ uid: p.uid, name: nameOf(p), kind: kindOf(p), locked: p.locked, hidden: !!p.hidden }))
  const single = selPieces.length === 1 ? selPieces[0]! : null

  const layersShown = desktop ? layersOpen : sheet === 'layers'
  const propsShown = desktop ? propsOpen : sheet === 'props'
  const toggleLayers = () => (desktop ? setLayersOpen((v) => !v) : setSheet((s) => (s === 'layers' ? null : 'layers')))
  const toggleProps = () => (desktop ? setPropsOpen((v) => !v) : setSheet((s) => (s === 'props' ? null : 'props')))

  const headBtn =
    'inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-sm font-medium text-fg-muted hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40 aria-pressed:border-border-strong aria-pressed:bg-muted aria-pressed:text-fg pointer-coarse:h-10'

  return (
    <section ref={rootRef} aria-label="Bancada" className="flex h-[calc(100dvh-var(--layout-header))] min-h-[26rem] flex-col overflow-hidden">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-background px-3 sm:px-4">
        <h1 className="font-display text-lg text-fg">Bancada</h1>
        <p aria-live="polite" className="sr-only md:not-sr-only md:min-w-0 md:flex-1 md:truncate md:pl-2 md:text-xs md:text-fg-subtle">
          {note || `${items.length} ${items.length === 1 ? 'peça' : 'peças'} (máximo ${MAX_ITEMS})${selected.length ? `, ${selected.length} ${selected.length === 1 ? 'selecionada' : 'selecionadas'}` : ''}. Fica guardada neste navegador.`}
        </p>
        <div className="ml-auto flex items-center gap-1.5 md:ml-0">
          <button type="button" className={headBtn} aria-pressed={layersShown} aria-label="Camadas" title="Camadas" onClick={toggleLayers}>
            <HugeiconsIcon icon={Layers01Icon} className="size-4" aria-hidden />
            <span className="max-sm:hidden">Camadas</span>
          </button>
          <button type="button" className={headBtn} aria-pressed={propsShown} aria-label="Propriedades" title="Propriedades" onClick={toggleProps}>
            <HugeiconsIcon icon={SlidersHorizontalIcon} className="size-4" aria-hidden />
            <span className="max-sm:hidden">Propriedades</span>
          </button>
          <button
            type="button"
            className={headBtn}
            disabled={items.length === 0 || exporting}
            aria-label="Baixar as peças da bancada como um projeto"
            title="Baixa um projeto React só, com o código e o exemplo de cada peça da bancada"
            onClick={() => {
              setExporting(true)
              announce('Montando o projeto…')
              void import('~/features/export/bench-project')
                .then((m) => m.downloadBenchProject(items.map((i) => i.id)))
                .then((p) => announce(p.skipped.length ? `Projeto baixado. Ficaram de fora: ${p.skipped.join('; ')}.` : 'Projeto baixado.'))
                .catch(() => announce('Não foi possível montar o projeto. Tente de novo.'))
                .finally(() => setExporting(false))
            }}
          >
            <HugeiconsIcon icon={ZipIcon} className="size-4" aria-hidden />
            <span className="max-sm:hidden">{exporting ? 'Montando…' : 'Baixar projeto'}</span>
          </button>
          <button
            type="button"
            className={cn(headBtn, confirmClear && 'border-error text-error hover:border-error hover:text-error')}
            disabled={items.length === 0}
            aria-label={confirmClear ? 'Confirmar: limpar a bancada' : 'Limpar bancada'}
            title="Limpar bancada"
            onClick={() => {
              if (!confirmClear) return setConfirmClear(true)
              clearBench()
              setSelection([])
              setConfirmClear(false)
              announce('Bancada limpa.')
            }}
          >
            <HugeiconsIcon icon={Delete02Icon} className="size-4" aria-hidden />
            <span className={cn(!confirmClear && 'max-sm:hidden')}>{confirmClear ? 'Confirmar' : 'Limpar'}</span>
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <aside
          aria-label="Camadas"
          className={cn(
            'min-h-0 shrink-0 flex-col overflow-y-auto bg-surface max-md:order-last max-md:h-[42%] max-md:border-t max-md:border-border md:w-60 md:border-r md:border-border',
            sheet === 'layers' ? 'flex' : 'hidden',
            layersOpen ? 'md:flex' : 'md:hidden',
          )}
        >
          <h2 className="sticky top-0 z-10 border-b border-border bg-surface px-3 py-2 text-xs font-medium text-fg-muted">Camadas</h2>
          <LayersPanel
            rows={rows}
            selected={selSet}
            onSelect={selectFromLayers}
            onRename={(uid, name) => renameOne(uid, name)}
            onToggleLock={toggleBenchLock}
            onToggleHidden={toggleHiddenOne}
            onReorder={(uid, to) => {
              reorderPiece(uid, to)
              const row = rows.find((r) => r.uid === uid)
              announce(`${row?.name ?? 'Peça'}: camada ${to + 1} de ${rows.length}, contando de cima.`)
            }}
            onRemove={(uid) => {
              setSelection([uid])
              removeSelection(false)
            }}
          />
        </aside>

        <div className="relative min-h-0 min-w-0 flex-1 max-md:order-first">
          <div
            ref={viewportRef}
            role="region"
            aria-label="Bancada de peças. Arraste uma peça para mover, as pontas para mudar o tamanho. Setas movem a seleção."
            tabIndex={0}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            className={cn(
              'absolute inset-0 touch-none overflow-hidden overscroll-none bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
              dragging === 'pan' ? 'cursor-grabbing' : panMode ? 'cursor-grab' : 'cursor-default',
            )}
            style={{
              backgroundImage: 'radial-gradient(circle, color-mix(in srgb, var(--color-border-strong) 55%, transparent) 1px, transparent 1.6px)',
              backgroundSize: `${step}px ${step}px`,
              backgroundPosition: `${view.x - step / 2}px ${view.y - step / 2}px`,
            }}
          >
            {ready && (
              <div className="pointer-events-none absolute top-0 left-0 origin-top-left" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }}>
                {items.map((p) => (
                  <BenchPiece
                    key={p.uid}
                    piece={p}
                    name={nameOf(p)}
                    selected={selSet.has(p.uid)}
                    live={tool === 'move' && !space && selected.length === 1 && selSet.has(p.uid)}
                    hand={panMode}
                    onMeasure={onMeasure}
                    onToggleLock={toggleBenchLock}
                    onRemove={removeOne}
                    onFocusSelect={(uid) => !selRef.current.includes(uid) && setSelection([uid])}
                  />
                ))}
              </div>
            )}
            {panMode && <div data-hit="bg" className={cn('absolute inset-0 z-5', dragging === 'pan' ? 'cursor-grabbing' : 'cursor-grab')} />}

            <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
              {ready &&
                visibleSel.map((p) => {
                  const b = sr(rectOf(p))
                  return <div key={p.uid} className="absolute border-2 border-accent" style={{ ...b, borderRadius: 12 * view.zoom + 2 }} />
                })}
              {ready && showHandles && selBox && selBox.width >= 40 && selBox.height >= 40 && (
                <div className="absolute" style={selBox}>
                  {HANDLES.map((h) => (
                    <span
                      key={h.h}
                      data-hit="handle"
                      data-uid={visibleSel[0]!.uid}
                      data-handle={h.h}
                      className={cn('pointer-events-auto absolute grid size-6 -translate-x-1/2 -translate-y-1/2 touch-none place-items-center pointer-coarse:size-9', h.cursor)}
                      style={{ left: h.x, top: h.y }}
                    >
                      <span className="size-2.5 rounded-[2px] border-2 border-accent bg-surface pointer-coarse:size-3.5" />
                    </span>
                  ))}
                </div>
              )}
              {ready && visibleBounds && selBox && (
                <>
                  {visibleSel.length > 1 && <div className="absolute rounded-sm border border-dashed border-accent" style={selBox} />}
                  <span
                    className="absolute -translate-x-1/2 rounded-md bg-accent px-1.5 py-0.5 text-3xs leading-none font-medium whitespace-nowrap text-accent-fg tabular-nums"
                    style={{ left: selBox.left + selBox.width / 2, top: selBox.top + selBox.height + 10 }}
                  >
                    {Math.round(visibleBounds.w)} × {Math.round(visibleBounds.h)}
                  </span>
                </>
              )}
              {guides.map((g, i) =>
                g.axis === 'x' ? (
                  <span key={i} className="absolute w-px bg-error" style={{ left: g.pos * view.zoom + view.x, top: g.from * view.zoom + view.y, height: (g.to - g.from) * view.zoom }} />
                ) : (
                  <span key={i} className="absolute h-px bg-error" style={{ top: g.pos * view.zoom + view.y, left: g.from * view.zoom + view.x, width: (g.to - g.from) * view.zoom }} />
                ),
              )}
              {marquee && <div className="absolute rounded-xs border border-accent bg-accent/10" style={{ left: marquee.x, top: marquee.y, width: marquee.w, height: marquee.h }} />}
            </div>
          </div>

          {ready && items.length === 0 && (
            <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center p-4 pb-20">
              <div className="pointer-events-auto w-full max-w-md rounded-xl bg-background/80">
                <EmptyState
                  variant="dashed"
                  title="A bancada está vazia"
                  description="Junte peças vivas para ver como ficam lado a lado. Use o botão + na barra de baixo ou “Adicionar à bancada” no menu … de qualquer componente."
                  actions={
                    <button
                      type="button"
                      onClick={addExamples}
                      className="inline-flex h-10 items-center rounded-lg border border-border bg-surface px-4 text-sm font-medium text-fg hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:h-11"
                    >
                      Começar com três peças de exemplo
                    </button>
                  }
                />
              </div>
            </div>
          )}

          {adding && <Picker onPick={addPiece} onClose={() => {
            setAdding(false)
            rootRef.current?.querySelector<HTMLElement>('[data-add]')?.focus()
          }} />}

          <div role="toolbar" aria-label="Ferramentas da bancada" className="absolute bottom-3 left-1/2 z-20 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-0.5 rounded-xl border border-border-strong bg-surface p-1 shadow-lg">
            <ToolButton label="Mover e selecionar" shortcut="V" pressed={tool === 'move'} onClick={() => setTool('move')}>
              <HugeiconsIcon icon={Cursor01Icon} className="size-4.5" aria-hidden />
            </ToolButton>
            <ToolButton label="Mão: arrastar a vista" shortcut="H" pressed={tool === 'hand'} onClick={() => setTool('hand')}>
              <HugeiconsIcon icon={HandGrabIcon} className="size-4.5" aria-hidden />
            </ToolButton>
            <span aria-hidden className="mx-0.5 h-5 w-px bg-border" />
            <ToolButton add label="Adicionar peça" expanded={adding} disabled={full} onClick={() => setAdding((v) => !v)}>
              <HugeiconsIcon icon={Add01Icon} className="size-4.5" aria-hidden />
            </ToolButton>
            <span aria-hidden className="mx-0.5 h-5 w-px bg-border" />
            <ToolButton label="Diminuir o zoom" shortcut={sc('mod+-')} disabled={view.zoom <= 0.1} onClick={() => zoomBy(0.8)}>
              <HugeiconsIcon icon={ZoomOutIcon} className="size-4.5" aria-hidden />
            </ToolButton>
            <DropdownMenu
              side="top"
              align="center"
              items={[
                { label: 'Ajustar tudo na tela', shortcut: sc('shift+1'), onSelect: fitAll, disabled: items.length === 0 },
                { label: 'Ajustar à seleção', shortcut: sc('shift+2'), onSelect: fitSelection, disabled: selected.length === 0 },
                { type: 'separator' },
                { label: 'Zoom em 50%', onSelect: () => zoomTo(0.5) },
                { label: 'Zoom em 100%', shortcut: sc('shift+0'), onSelect: () => zoomTo(1) },
                { label: 'Zoom em 200%', onSelect: () => zoomTo(2) },
                { type: 'separator' },
                { label: 'Aumentar o zoom', shortcut: sc('mod+='), onSelect: () => zoomBy(1.25) },
                { label: 'Diminuir o zoom', shortcut: sc('mod+-'), onSelect: () => zoomBy(0.8) },
              ]}
            >
              <button
                type="button"
                aria-label={`Zoom em ${pct}%. Abrir as opções de zoom`}
                className="h-9 min-w-14 rounded-lg px-2 text-sm font-medium text-fg-muted tabular-nums hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:h-11"
              >
                {pct}%
              </button>
            </DropdownMenu>
            <ToolButton label="Aumentar o zoom" shortcut={sc('mod+=')} disabled={view.zoom >= 4} onClick={() => zoomBy(1.25)}>
              <HugeiconsIcon icon={ZoomInIcon} className="size-4.5" aria-hidden />
            </ToolButton>
          </div>
        </div>

        <aside
          aria-label="Propriedades"
          className={cn(
            'min-h-0 shrink-0 flex-col overflow-y-auto bg-surface max-md:order-last max-md:h-[42%] max-md:border-t max-md:border-border md:w-64 md:border-l md:border-border',
            sheet === 'props' ? 'flex' : 'hidden',
            propsOpen ? 'md:flex' : 'md:hidden',
          )}
        >
          <h2 className="sticky top-0 z-10 border-b border-border bg-surface px-3 py-2 text-xs font-medium text-fg-muted">Propriedades</h2>
          <PropertiesPanel
            count={selPieces.length}
            single={single ? { name: nameOf(single), kind: kindOf(single), componentId: single.id, locked: single.locked, hidden: !!single.hidden, customSize: single.w !== undefined || single.h !== undefined } : null}
            bounds={bounds}
            anyLocked={selPieces.some((p) => p.locked)}
            onBounds={setBounds}
            onRename={(name) => single && renameOne(single.uid, name)}
            onAlign={alignSelection}
            onOrder={orderSelection}
            onDuplicate={duplicateSelection}
            onRemove={() => removeSelection(false)}
            onToggleLock={toggleLockSelection}
            onToggleHidden={toggleHiddenSelection}
            onResetSize={() => resetPieceSize(selRef.current)}
          />
        </aside>
      </div>
    </section>
  )
}

export { benchStore }
