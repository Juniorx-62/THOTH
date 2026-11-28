/**
 * Layout of the code editor workbench: which panels are on screen, where they
 * sit and how big they are. Everything here is pure (no DOM, no React) so it can
 * be tested; the component only feeds it measurements and renders the result.
 */

export type Arrangement = 'editor-left' | 'editor-right' | 'stacked' | 'preview-focus'
export type EditorArrangement = Exclude<Arrangement, 'preview-focus'>
export type ConsolePlacement = 'bottom' | 'side'
export type PaneId = 'editor' | 'preview' | 'console'
export type Axis = 'x' | 'y'

export interface LayoutState {
  arrangement: Arrangement
  /** Where the editor goes back to when "preview in focus" is turned off. */
  restoreTo: EditorArrangement
  consoleOpen: boolean
  consolePlacement: ConsolePlacement
  /** Editor share of the workbench along its axis, in %. */
  editorSize: number
  /** Console share of the workbench along its axis, in %. */
  consoleSize: number
}

export const DEFAULT_EDITOR_SIZE = 50
export const defaultConsoleSize = (placement: ConsolePlacement) => (placement === 'side' ? 36 : 32)

export const DEFAULT_LAYOUT: LayoutState = {
  arrangement: 'editor-left',
  restoreTo: 'editor-left',
  consoleOpen: true,
  consolePlacement: 'bottom',
  editorSize: DEFAULT_EDITOR_SIZE,
  consoleSize: defaultConsoleSize('bottom'),
}

export const ARRANGEMENTS: Arrangement[] = ['editor-left', 'editor-right', 'stacked', 'preview-focus']
const EDITOR_ARRANGEMENTS: EditorArrangement[] = ['editor-left', 'editor-right', 'stacked']

/** Width of the strip that stands in for the editor in "preview in focus", in rem. */
export const RAIL_REM = 2.25

/** Smallest size of each panel, in px, along each axis. No panel can be dragged away. */
export const MIN_PX: Record<PaneId, Record<Axis, number>> = {
  editor: { x: 280, y: 150 },
  preview: { x: 240, y: 150 },
  console: { x: 220, y: 112 },
}

/** On a phone the console is the only panel with an adjustable size (height). */
export const MOBILE_PREVIEW_MIN_PX = 120

export const MAX_PCT = 90
export const MIN_PCT = 5

export interface Bounds {
  w: number
  h: number
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

/** Editor arrangement the layout is based on ("preview in focus" keeps the one it came from). */
export const baseArrangement = (l: LayoutState): EditorArrangement => (l.arrangement === 'preview-focus' ? l.restoreTo : l.arrangement)

export const editorAxis = (l: LayoutState): Axis => (baseArrangement(l) === 'stacked' ? 'y' : 'x')

/** The console shares the editor's axis only when it sits beside the preview in a side-by-side layout. */
export const consoleAxis = (l: LayoutState, wide: boolean): Axis => (!wide || l.consolePlacement === 'bottom' ? 'y' : 'x')

/** Stored layout from anything found in storage: unknown or broken parts fall back to the defaults. */
export function sanitizeLayout(raw: unknown): LayoutState {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_LAYOUT }
  const r = raw as Record<string, unknown>
  const arrangement = ARRANGEMENTS.includes(r.arrangement as Arrangement) ? (r.arrangement as Arrangement) : DEFAULT_LAYOUT.arrangement
  const restoreTo = EDITOR_ARRANGEMENTS.includes(r.restoreTo as EditorArrangement)
    ? (r.restoreTo as EditorArrangement)
    : arrangement === 'preview-focus'
      ? DEFAULT_LAYOUT.restoreTo
      : arrangement
  const consolePlacement: ConsolePlacement = r.consolePlacement === 'side' ? 'side' : 'bottom'
  const size = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, MIN_PCT, MAX_PCT) : fallback)
  return {
    arrangement,
    restoreTo,
    consoleOpen: typeof r.consoleOpen === 'boolean' ? r.consoleOpen : DEFAULT_LAYOUT.consoleOpen,
    consolePlacement,
    editorSize: size(r.editorSize, DEFAULT_EDITOR_SIZE),
    consoleSize: size(r.consoleSize, defaultConsoleSize(consolePlacement)),
  }
}

/** The arrangement a user asked for, remembering which editor arrangement to come back to. */
export function withArrangement(l: LayoutState, arrangement: Arrangement): LayoutState {
  return { ...l, arrangement, restoreTo: arrangement === 'preview-focus' ? l.restoreTo : arrangement }
}

export interface PaneLimits {
  min: number
  max: number
}

/**
 * Smallest and largest size of the editor or the console in %, for the measured
 * workbench. The preview always keeps its minimum, and when two panels share an
 * axis the other one's size is reserved too.
 */
export function paneLimits(pane: 'editor' | 'console', l: LayoutState, bounds: Bounds, wide: boolean): PaneLimits {
  const axis = pane === 'editor' ? editorAxis(l) : consoleAxis(l, wide)
  const total = axis === 'x' ? bounds.w : bounds.h
  if (total <= 0) return { min: MIN_PCT, max: MAX_PCT }
  const pct = (px: number) => (px / total) * 100
  const previewMin = wide ? MIN_PX.preview[axis] : MOBILE_PREVIEW_MIN_PX
  let reserve = pct(previewMin) + pct(2)
  if (wide) {
    if (pane === 'editor' && l.consoleOpen && consoleAxis(l, wide) === axis) reserve += l.consoleSize
    if (pane === 'console' && l.arrangement !== 'preview-focus' && editorAxis(l) === axis) reserve += l.editorSize
    if (pane === 'console' && l.arrangement === 'preview-focus' && editorAxis(l) === axis) reserve += pct(RAIL_REM * 16)
  }
  const max = Math.min(MAX_PCT, 100 - reserve)
  const min = Math.min(pct(MIN_PX[pane][axis]), max)
  return { min: Math.max(MIN_PCT / 2, min), max: Math.max(min, max) }
}

/** Sizes as drawn: the stored ones pulled inside the limits of the current window. */
export function effectiveLayout(l: LayoutState, bounds: Bounds, wide: boolean): LayoutState {
  if (bounds.w <= 0 || bounds.h <= 0) return l
  const e = paneLimits('editor', l, bounds, wide)
  const editorSize = clamp(l.editorSize, e.min, e.max)
  const withEditor = { ...l, editorSize }
  const c = paneLimits('console', withEditor, bounds, wide)
  return { ...withEditor, consoleSize: clamp(l.consoleSize, c.min, c.max) }
}

export type GridPart = PaneId | 'sepA' | 'sepB' | 'rail'

export interface GridPlan {
  /** Value for `grid-template-areas`. */
  areas: string
  columns: string
  rows: string
  /** Everything not listed here is hidden (display: none). */
  visible: ReadonlySet<GridPart>
}

export interface GridInput {
  layout: LayoutState
  wide: boolean
  /** The panel taking the whole workbench, or null. */
  maximized: PaneId | null
  /** Phone: which of the two tabs is showing. */
  mobilePane: 'code' | 'preview'
}

const SEP = '1px'
const FLEX = 'minmax(0,1fr)'

/** Rows of area names to the string `grid-template-areas` wants. */
const areaString = (rows: string[][]) => rows.map((r) => `"${r.join(' ')}"`).join(' ')

/**
 * The CSS grid that places the three panels and the two dividers. The elements
 * never change place in the DOM (the preview's iframe would reload if they did):
 * only these templates change.
 */
export function buildGrid({ layout, wide, maximized, mobilePane }: GridInput): GridPlan {
  const full = (part: PaneId): GridPlan => ({ areas: areaString([[part]]), columns: FLEX, rows: FLEX, visible: new Set<GridPart>([part]) })

  if (!wide) {
    if (maximized === 'console') return full('console')
    if (mobilePane === 'code') return full('editor')
    if (!layout.consoleOpen) return full('preview')
    return {
      areas: areaString([['preview'], ['sepB'], ['console']]),
      columns: FLEX,
      rows: `${FLEX} ${SEP} ${layout.consoleSize}%`,
      visible: new Set<GridPart>(['preview', 'sepB', 'console']),
    }
  }

  if (maximized) return full(maximized)

  const focus = layout.arrangement === 'preview-focus'
  const base = baseArrangement(layout)
  const editorPart: GridPart = focus ? 'rail' : 'editor'
  const editorTrack = focus ? `${RAIL_REM}rem` : `${layout.editorSize}%`
  const sepA = focus ? '0px' : SEP
  const consoleTrack = `${layout.consoleSize}%`
  const open = layout.consoleOpen
  const side = layout.consolePlacement === 'side'
  const visible = new Set<GridPart>([editorPart, 'preview'])
  if (!focus) visible.add('sepA')
  if (open) {
    visible.add('console')
    visible.add('sepB')
  }
  // In "preview in focus" the strip sits in the editor's cell and keeps the divider track at zero.
  const E: GridPart = 'editor'

  if (base === 'stacked') {
    if (open && side) {
      return {
        areas: areaString([[E, E, E], ['sepA', 'sepA', 'sepA'], ['preview', 'sepB', 'console']]),
        columns: `${FLEX} ${SEP} ${consoleTrack}`,
        rows: `${editorTrack} ${sepA} ${FLEX}`,
        visible,
      }
    }
    return {
      areas: areaString(open ? [[E], ['sepA'], ['preview'], ['sepB'], ['console']] : [[E], ['sepA'], ['preview']]),
      columns: FLEX,
      rows: `${editorTrack} ${sepA} ${FLEX}${open ? ` ${SEP} ${consoleTrack}` : ''}`,
      visible,
    }
  }

  const mirror = base === 'editor-right'
  const order = (cells: string[]) => (mirror ? [...cells].reverse() : cells)
  const tracks = (cells: string[]) => order(cells).join(' ')
  if (open && side) {
    return {
      areas: areaString([order([E, 'sepA', 'preview', 'sepB', 'console'])]),
      columns: tracks([editorTrack, sepA, FLEX, SEP, consoleTrack]),
      rows: FLEX,
      visible,
    }
  }
  const column = (right: string) => order([E, 'sepA', right])
  return {
    areas: areaString(open ? [column('preview'), column('sepB'), column('console')] : [column('preview')]),
    columns: tracks([editorTrack, sepA, FLEX]),
    rows: open ? `${FLEX} ${SEP} ${consoleTrack}` : FLEX,
    visible,
  }
}

/* Storage ------------------------------------------------------------------ */

export const LAYOUT_KEY = 'thoth:code:layout:v1'

export function loadLayout(): LayoutState {
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(LAYOUT_KEY)
    return raw ? sanitizeLayout(JSON.parse(raw)) : { ...DEFAULT_LAYOUT }
  } catch {
    return { ...DEFAULT_LAYOUT }
  }
}

export function saveLayout(l: LayoutState) {
  try {
    localStorage.setItem(LAYOUT_KEY, JSON.stringify(l))
  } catch {
    /* storage full or blocked: the layout still works until the page closes */
  }
}
