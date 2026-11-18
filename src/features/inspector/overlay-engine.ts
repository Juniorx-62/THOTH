/**
 * The canvas side of the inspector, written without React on purpose: hover
 * and selection boxes follow the pointer every frame, so they are plain DOM
 * nodes updated in one requestAnimationFrame, measured with
 * getBoundingClientRect/getComputedStyle and kept in sync by
 * ResizeObserver/MutationObserver.
 *
 * While inspecting, pointer and keyboard events aimed at the component are
 * caught on window (capture phase, before React sees them), so clicks select
 * instead of activating the component.
 */
import { describeColor, formatRatio, parseColor, textContrast } from './color'
import type { InspectorController, InspectorState } from './controller'
import { canEditText, classesOf, describeRole, hasText, isFocusable, isInspectable, nameOf, shortLabel, tagOf, truncate, type Inspectable } from './describe'
import { boxRects, distanceGuides, formatPx, formatSize, readBox, type Rect } from './measure'
import { lockPointerStyle } from '~/components/preview/scrub'

type HandleKind = 'padding-top' | 'padding-right' | 'padding-bottom' | 'padding-left' | 'size'

interface BoxLayer {
  root: HTMLDivElement
  margin: HTMLDivElement
  border: HTMLDivElement
  padding: HTMLDivElement
  content: HTMLDivElement
  outline: HTMLDivElement
}

interface Drag {
  kind: HandleKind
  id: number
  x: number
  y: number
  el: Inspectable
  group: number
  handle: HTMLElement
  startValue: number
  startW: number
  startH: number
  movedX: boolean
  movedY: boolean
  unlock: () => void
}

interface Editing {
  el: HTMLElement
  nodes: ChildNode[]
  data: string[]
  before: string
  attr: string | null
}

const HANDLE_LABEL: Record<Exclude<HandleKind, 'size'>, string> = {
  'padding-top': 'Espaço interno em cima',
  'padding-right': 'Espaço interno à direita',
  'padding-bottom': 'Espaço interno embaixo',
  'padding-left': 'Espaço interno à esquerda',
}

const CURSOR: Record<HandleKind, string> = {
  'padding-top': 'ns-resize',
  'padding-bottom': 'ns-resize',
  'padding-left': 'ew-resize',
  'padding-right': 'ew-resize',
  size: 'nwse-resize',
}

// DevTools colours, taken from the brand tokens so both themes stay legible.
const TINT = {
  margin: 'color-mix(in oklab, var(--color-warning) 36%, transparent)',
  border: 'color-mix(in oklab, var(--color-accent) 46%, transparent)',
  padding: 'color-mix(in oklab, var(--color-success) 36%, transparent)',
  content: 'color-mix(in oklab, var(--color-info) 40%, transparent)',
}
const TINT_SELECTED = {
  margin: 'color-mix(in oklab, var(--color-warning) 22%, transparent)',
  border: 'color-mix(in oklab, var(--color-accent) 30%, transparent)',
  padding: 'color-mix(in oklab, var(--color-success) 24%, transparent)',
  content: 'color-mix(in oklab, var(--color-info) 16%, transparent)',
}

function div(className: string, parent?: HTMLElement): HTMLDivElement {
  const d = document.createElement('div')
  d.className = className
  if (parent) parent.appendChild(d)
  return d
}

function span(className: string, text: string, parent?: HTMLElement): HTMLSpanElement {
  const s = document.createElement('span')
  s.className = className
  s.textContent = text
  if (parent) parent.appendChild(s)
  return s
}

function place(node: HTMLElement, r: Rect, base: DOMRect) {
  const s = node.style
  s.transform = `translate(${r.x - base.left}px, ${r.y - base.top}px)`
  s.width = `${Math.max(0, r.width)}px`
  s.height = `${Math.max(0, r.height)}px`
}

const toRect = (r: DOMRect): Rect => ({ x: r.left, y: r.top, width: r.width, height: r.height })

let coarseQuery: MediaQueryList | null = null
/** Touch screens get bigger handles and no hover card. */
const coarse = () => {
  if (typeof matchMedia === 'undefined') return false
  coarseQuery ??= matchMedia('(pointer: coarse)')
  return coarseQuery.matches
}

export interface EngineOptions {
  layer: HTMLDivElement
  live: HTMLElement
  section: HTMLElement
  root: HTMLElement
  controller: InspectorController
}

export class OverlayEngine {
  private layer: HTMLDivElement
  private live: HTMLElement
  private section: HTMLElement
  private root: HTMLElement
  private controller: InspectorController
  private active = false
  private raf = 0
  private hovered: Inspectable | null = null
  private panelHover: Inspectable | null = null
  private alt = false
  private overCanvas = false
  private press: { id: number; x: number; y: number; touch: boolean } | null = null
  private drag: Drag | null = null
  private editing: Editing | null = null
  private readout: { text: string; x: number; y: number } | null = null
  private message: { text: string; until: number } | null = null
  private tipFor: Inspectable | null = null
  private tipRev = -1
  private lastSelected: Inspectable | null = null
  /** The "how to" hint shows until the first hover or selection. */
  private introDone = false
  private addedTabIndex = false
  private unsubscribe: () => void
  private ro: ResizeObserver
  private mo: MutationObserver
  private observed = new Set<Element>()

  private hoverBox: BoxLayer
  private selBox: BoxLayer
  private guideBox: HTMLDivElement
  private guides: HTMLDivElement
  private tip: HTMLDivElement
  private chip: HTMLDivElement
  private readoutEl: HTMLDivElement
  private hint: HTMLDivElement
  private handles: Record<HandleKind, HTMLDivElement>

  constructor(o: EngineOptions) {
    this.layer = o.layer
    this.live = o.live
    this.section = o.section
    this.root = o.root
    this.controller = o.controller

    const L = this.layer
    this.hoverBox = this.createBox(false)
    this.selBox = this.createBox(true)
    this.guideBox = div('absolute top-0 left-0 rounded-[1px] border border-dashed border-error', L)
    this.guides = div('absolute inset-0', L)
    this.handles = {
      'padding-top': this.createHandle('padding-top'),
      'padding-right': this.createHandle('padding-right'),
      'padding-bottom': this.createHandle('padding-bottom'),
      'padding-left': this.createHandle('padding-left'),
      size: this.createHandle('size'),
    }
    this.chip = div('absolute top-0 left-0 rounded-md bg-primary px-1.5 py-0.5 font-mono text-2xs whitespace-nowrap text-primary-fg shadow-sm', L)
    this.tip = div(
      'absolute top-0 left-0 flex w-max max-w-72 flex-col gap-1.5 rounded-lg border border-border-strong bg-surface-overlay p-2.5 text-2xs text-fg shadow-lg',
      L,
    )
    this.readoutEl = div('absolute top-0 left-0 rounded-md bg-fg px-1.5 py-0.5 font-mono text-2xs whitespace-nowrap text-background shadow-md', L)
    this.hint = div(
      'absolute top-2 left-1/2 max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-full border border-border bg-surface-overlay px-3 py-1 text-center text-2xs text-fg-muted shadow-sm',
      L,
    )
    for (const n of [this.guideBox, this.chip, this.tip, this.readoutEl, this.hint]) n.hidden = true

    this.ro = new ResizeObserver(() => {
      this.schedule()
      this.controller.tick()
    })
    this.mo = new MutationObserver(() => {
      this.tipRev = -1
      this.schedule()
    })

    this.controller.actions = {
      editText: (el) => {
        this.controller.select(el)
        this.startEditing(el)
      },
      focusCanvas: () => this.focusCanvas(),
      previewHover: (el) => {
        this.panelHover = el
        this.schedule()
      },
    }
    this.unsubscribe = this.controller.subscribe(this.onState)
    this.onState()
  }

  /* -------------------------------------------------------------- */
  /* DOM building                                                    */
  /* -------------------------------------------------------------- */

  private createBox(selected: boolean): BoxLayer {
    const tint = selected ? TINT_SELECTED : TINT
    const root = div('absolute inset-0', this.layer)
    const ring = (color: string) => {
      const d = div('absolute top-0 left-0 box-border', root)
      d.style.borderStyle = 'solid'
      d.style.borderColor = color
      return d
    }
    const margin = ring(tint.margin)
    const border = ring(tint.border)
    const padding = ring(tint.padding)
    const content = div('absolute top-0 left-0', root)
    content.style.background = tint.content
    const outline = div('absolute top-0 left-0 box-border', root)
    outline.style.border = selected ? '1.5px solid var(--color-primary-emphasis)' : '1px solid color-mix(in oklab, var(--color-info) 80%, transparent)'
    root.hidden = true
    return { root, margin, border, padding, content, outline }
  }

  private createHandle(kind: HandleKind): HTMLDivElement {
    const h = div('pointer-events-auto absolute top-0 left-0 grid touch-none place-items-center', this.layer)
    h.dataset.handle = kind
    h.style.cursor = CURSOR[kind]
    const dot = div(
      kind === 'size'
        ? 'size-2.5 rounded-xs border-[1.5px] border-background bg-primary-emphasis shadow-sm'
        : 'rounded-full border border-background bg-success shadow-sm',
      h,
    )
    if (kind !== 'size') {
      const horizontal = kind === 'padding-top' || kind === 'padding-bottom'
      dot.style.width = horizontal ? '16px' : '5px'
      dot.style.height = horizontal ? '5px' : '16px'
    }
    h.title = kind === 'size' ? 'Arraste para mudar a largura e a altura' : `Arraste para mudar o ${HANDLE_LABEL[kind].toLowerCase()}`
    h.addEventListener('pointerdown', this.onHandleDown)
    h.hidden = true
    return h
  }

  /* -------------------------------------------------------------- */
  /* Lifecycle                                                       */
  /* -------------------------------------------------------------- */

  private onState = () => {
    const st = this.controller.getSnapshot()
    if (st.enabled && !this.active) this.start()
    else if (!st.enabled && this.active) this.stop()
    if (st.selected !== this.lastSelected) {
      this.lastSelected = st.selected
      this.panelHover = null
      if (st.selected) this.introDone = true
      if (this.editing && this.editing.el !== st.selected) this.finishEditing(true)
      this.observeTargets()
      if (st.selected && this.active) {
        const r = st.selected.getBoundingClientRect()
        this.announce(`Selecionado: ${shortLabel(st.selected)}, ${formatSize(r.width, r.height)} pixels.`)
      }
    }
    this.tipRev = -1
    this.schedule()
  }

  private start() {
    this.active = true
    const w = window
    w.addEventListener('pointermove', this.onPointerMove, true)
    w.addEventListener('pointerdown', this.onPointerDown, true)
    w.addEventListener('pointerup', this.onPointerUp, true)
    w.addEventListener('pointercancel', this.onPointerCancel, true)
    w.addEventListener('mousedown', this.onMouseDown, true)
    w.addEventListener('click', this.onClick, true)
    w.addEventListener('auxclick', this.onClick, true)
    w.addEventListener('dblclick', this.onDblClick, true)
    w.addEventListener('keydown', this.onKeyDown, true)
    w.addEventListener('keyup', this.onKeyUp, true)
    for (const type of ['pointerover', 'pointerout', 'mouseover', 'mouseout', 'mousemove', 'mouseup', 'contextmenu'])
      w.addEventListener(type, this.onPassive, true)
    for (const type of ['touchstart', 'touchmove', 'touchend']) w.addEventListener(type, this.onPassive, { capture: true, passive: true })
    w.addEventListener('dragstart', this.onPrevent, true)
    w.addEventListener('selectstart', this.onPrevent, true)
    w.addEventListener('scroll', this.schedule, { capture: true, passive: true })
    w.addEventListener('resize', this.schedule)
    w.addEventListener('blur', this.onBlur)
    this.section.addEventListener('focus', this.onSectionFocus)
    if (!this.section.hasAttribute('tabindex')) {
      this.section.tabIndex = 0
      this.addedTabIndex = true
    }
    this.mo.observe(this.root, { subtree: true, childList: true, attributes: true, characterData: true })
    this.observeTargets()
    this.layer.hidden = false
    this.schedule()
  }

  private stop() {
    this.active = false
    this.finishEditing(true)
    this.endDrag()
    const w = window
    w.removeEventListener('pointermove', this.onPointerMove, true)
    w.removeEventListener('pointerdown', this.onPointerDown, true)
    w.removeEventListener('pointerup', this.onPointerUp, true)
    w.removeEventListener('pointercancel', this.onPointerCancel, true)
    w.removeEventListener('mousedown', this.onMouseDown, true)
    w.removeEventListener('click', this.onClick, true)
    w.removeEventListener('auxclick', this.onClick, true)
    w.removeEventListener('dblclick', this.onDblClick, true)
    w.removeEventListener('keydown', this.onKeyDown, true)
    w.removeEventListener('keyup', this.onKeyUp, true)
    for (const type of ['pointerover', 'pointerout', 'mouseover', 'mouseout', 'mousemove', 'mouseup', 'contextmenu'])
      w.removeEventListener(type, this.onPassive, true)
    for (const type of ['touchstart', 'touchmove', 'touchend']) w.removeEventListener(type, this.onPassive, { capture: true })
    w.removeEventListener('dragstart', this.onPrevent, true)
    w.removeEventListener('selectstart', this.onPrevent, true)
    w.removeEventListener('scroll', this.schedule, { capture: true })
    w.removeEventListener('resize', this.schedule)
    w.removeEventListener('blur', this.onBlur)
    this.section.removeEventListener('focus', this.onSectionFocus)
    if (this.addedTabIndex) {
      this.section.removeAttribute('tabindex')
      this.addedTabIndex = false
    }
    this.mo.disconnect()
    this.ro.disconnect()
    this.observed.clear()
    this.hovered = null
    this.panelHover = null
    this.press = null
    this.alt = false
    this.readout = null
    this.message = null
    this.introDone = false
    if (this.raf) cancelAnimationFrame(this.raf)
    this.raf = 0
    this.layer.hidden = true
  }

  destroy() {
    if (this.active) this.stop()
    this.unsubscribe()
    this.controller.actions = {}
    this.layer.replaceChildren()
  }

  private observeTargets() {
    if (!this.active) return
    const want = new Set<Element>([this.section])
    const frame = this.root.parentElement
    if (frame) want.add(frame)
    const sel = this.controller.getSnapshot().selected
    if (sel) want.add(sel)
    if (this.hovered) want.add(this.hovered)
    for (const el of this.observed) if (!want.has(el)) this.ro.unobserve(el)
    for (const el of want) if (!this.observed.has(el)) this.ro.observe(el)
    this.observed = want
  }

  schedule = () => {
    if (!this.active || this.raf) return
    this.raf = requestAnimationFrame(this.update)
  }

  /* -------------------------------------------------------------- */
  /* Events                                                          */
  /* -------------------------------------------------------------- */

  /** Where an event lands: our own handles, the text being edited, the canvas, or elsewhere. */
  private route(e: Event): 'ignore' | 'editing' | 'canvas' {
    const t = e.target
    if (!(t instanceof Node)) return 'ignore'
    if (this.layer.contains(t)) return 'ignore'
    if (this.editing && this.editing.el.contains(t)) return 'editing'
    if (!this.section.contains(t)) return 'ignore'
    const el = t instanceof Element ? t : t.parentElement
    // Preview chrome (viewport resize handles) keeps working while inspecting.
    if (el?.closest('[data-preview-chrome]')) return 'ignore'
    return 'canvas'
  }

  private hitTest(x: number, y: number): Inspectable | null {
    const el = document.elementFromPoint(x, y)
    if (!el || el === this.root || !this.root.contains(el) || this.layer.contains(el)) return null
    // An icon is one thing to inspect, not a pile of paths.
    const svg = el.closest('svg')
    const pick = svg && this.root.contains(svg) ? svg : el
    return isInspectable(pick) ? pick : null
  }

  private setHover(el: Inspectable | null) {
    if (el === this.hovered) return
    this.hovered = el
    if (el) this.introDone = true
    this.observeTargets()
    this.schedule()
  }

  private onPointerMove = (e: PointerEvent) => {
    if (this.drag) return
    const where = this.route(e)
    if (where === 'editing') {
      e.stopImmediatePropagation()
      return
    }
    if (where === 'ignore' && e.target instanceof Node && this.layer.contains(e.target)) return
    this.overCanvas = where === 'canvas'
    if (this.overCanvas) this.panelHover = null
    if (this.alt !== e.altKey) {
      this.alt = e.altKey
      this.schedule()
    }
    if (e.pointerType === 'touch') {
      if (where === 'canvas') e.stopImmediatePropagation()
      return
    }
    this.setHover(where === 'canvas' ? this.hitTest(e.clientX, e.clientY) : null)
    if (where === 'canvas') e.stopImmediatePropagation()
  }

  private onPointerDown = (e: PointerEvent) => {
    const where = this.route(e)
    if (where === 'editing') {
      e.stopImmediatePropagation()
      return
    }
    if (where !== 'canvas') return
    e.stopImmediatePropagation()
    e.preventDefault()
    if (this.editing) this.finishEditing(true)
    if (e.pointerType === 'mouse' && e.button !== 0) return
    this.press = { id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch' }
  }

  private onPointerUp = (e: PointerEvent) => {
    const where = this.route(e)
    if (where === 'editing') {
      e.stopImmediatePropagation()
      return
    }
    if (where === 'canvas') e.stopImmediatePropagation()
    const p = this.press
    if (!p || p.id !== e.pointerId) return
    this.press = null
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > (p.touch ? 12 : 6)) return
    this.controller.select(this.hitTest(e.clientX, e.clientY))
    this.focusCanvas()
  }

  private onPointerCancel = (e: PointerEvent) => {
    if (this.press?.id === e.pointerId) this.press = null
    if (this.route(e) === 'canvas') e.stopImmediatePropagation()
  }

  private onMouseDown = (e: MouseEvent) => {
    const where = this.route(e)
    if (where === 'canvas') {
      e.preventDefault()
      e.stopImmediatePropagation()
    } else if (where === 'editing') e.stopImmediatePropagation()
  }

  private onClick = (e: MouseEvent) => {
    const where = this.route(e)
    if (where === 'canvas') {
      e.preventDefault()
      e.stopImmediatePropagation()
    } else if (where === 'editing') e.stopImmediatePropagation()
  }

  private onDblClick = (e: MouseEvent) => {
    const where = this.route(e)
    if (where === 'editing') {
      e.stopImmediatePropagation()
      return
    }
    if (where !== 'canvas') return
    e.preventDefault()
    e.stopImmediatePropagation()
    const hit = this.hitTest(e.clientX, e.clientY)
    if (!hit) return
    if (canEditText(hit)) {
      this.controller.select(hit)
      this.startEditing(hit)
    } else this.flash(hasText(hit) ? 'Este elemento junta textos de outros elementos. Dê dois cliques direto no trecho que quer mudar.' : 'Este elemento não tem texto para editar.')
  }

  private onPassive = (e: Event) => {
    const where = this.route(e)
    if (where === 'canvas' || where === 'editing') e.stopImmediatePropagation()
  }

  private onPrevent = (e: Event) => {
    const where = this.route(e)
    if (where === 'canvas') {
      e.preventDefault()
      e.stopImmediatePropagation()
    }
  }

  private onBlur = () => {
    if (this.alt) {
      this.alt = false
      this.schedule()
    }
  }

  private onSectionFocus = () => {
    // Keyboard users reach the canvas with Tab: start on the first element.
    if (this.controller.getSnapshot().selected || !this.section.matches(':focus-visible')) return
    const first = this.root.firstElementChild
    if (first && isInspectable(first)) this.controller.select(first)
  }

  private onKeyDown = (e: KeyboardEvent) => {
    const t = e.target
    if (this.editing) {
      if (t instanceof Node && this.editing.el.contains(t)) {
        e.stopImmediatePropagation()
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault()
          this.finishEditing(true)
          this.focusCanvas()
        } else if (e.key === 'Escape') {
          e.preventDefault()
          this.finishEditing(false)
          this.focusCanvas()
        }
      }
      return
    }
    if (e.key === 'Alt') {
      if (this.overCanvas) e.preventDefault()
      if (!this.alt) {
        this.alt = true
        this.schedule()
      }
      return
    }
    if (!(t instanceof Node) || this.route(e) !== 'canvas') return
    const handled = this.handleKey(e)
    if (handled) e.preventDefault()
    if (handled || this.root.contains(t)) e.stopImmediatePropagation()
  }

  private onKeyUp = (e: KeyboardEvent) => {
    if (e.key === 'Alt') {
      if (this.overCanvas) e.preventDefault()
      this.alt = false
      this.schedule()
      return
    }
    const where = this.route(e)
    if (where === 'editing' || (where === 'canvas' && e.target instanceof Node && this.root.contains(e.target))) e.stopImmediatePropagation()
  }

  private handleKey(e: KeyboardEvent): boolean {
    if (e.ctrlKey || e.metaKey) return false
    const sel = this.controller.getSnapshot().selected
    switch (e.key) {
      case 'Escape':
        if (sel) this.controller.select(null)
        else this.controller.setEnabled(false)
        return true
      case 'i':
      case 'I':
        if (e.altKey || e.shiftKey) return false
        this.controller.setEnabled(false)
        return true
      case 'ArrowUp':
        return this.walk(sel, 'parent')
      case 'ArrowDown':
        return this.walk(sel, 'child')
      case 'ArrowLeft':
        return this.walk(sel, 'prev')
      case 'ArrowRight':
        return this.walk(sel, 'next')
      case 'Enter':
      case 'F2':
        if (sel && canEditText(sel)) {
          this.startEditing(sel)
          return true
        }
        return false
    }
    return false
  }

  private walk(sel: Inspectable | null, dir: 'parent' | 'child' | 'prev' | 'next'): boolean {
    let next: Element | null
    if (!sel) next = this.root.firstElementChild
    else if (dir === 'parent') next = sel.parentElement && sel.parentElement !== this.root && this.root.contains(sel.parentElement) ? sel.parentElement : null
    else if (dir === 'child') next = sel.firstElementChild
    else if (dir === 'prev') next = sel.previousElementSibling
    else next = sel.nextElementSibling
    if (next && isInspectable(next)) {
      this.controller.select(next)
      next.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
    return true
  }

  focusCanvas() {
    if (document.activeElement !== this.section) this.section.focus({ preventScroll: true })
  }

  private announce(text: string) {
    this.live.textContent = text
  }

  private flash(text: string) {
    this.message = { text, until: Date.now() + 3200 }
    this.schedule()
    setTimeout(this.schedule, 3300)
  }

  /* -------------------------------------------------------------- */
  /* Handles (padding edges, size corner)                            */
  /* -------------------------------------------------------------- */

  private onHandleDown = (e: PointerEvent) => {
    const handle = e.currentTarget as HTMLElement
    const kind = handle.dataset.handle as HandleKind
    const el = this.controller.getSnapshot().selected
    if (!el || (e.pointerType === 'mouse' && e.button !== 0)) return
    e.preventDefault()
    e.stopPropagation()
    try {
      handle.setPointerCapture(e.pointerId)
    } catch {
      /* gone */
    }
    const cs = getComputedStyle(el)
    const r = el.getBoundingClientRect()
    this.drag = {
      kind,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      el,
      group: this.controller.beginGroup(),
      handle,
      startValue: kind === 'size' ? 0 : parseFloat(cs.getPropertyValue(kind)) || 0,
      startW: parseFloat(cs.width) || r.width,
      startH: parseFloat(cs.height) || r.height,
      movedX: false,
      movedY: false,
      unlock: lockPointerStyle(CURSOR[kind]),
    }
    handle.addEventListener('pointermove', this.onHandleMove)
    handle.addEventListener('pointerup', this.onHandleUp)
    handle.addEventListener('pointercancel', this.onHandleUp)
    this.schedule()
  }

  private onHandleMove = (e: PointerEvent) => {
    const d = this.drag
    if (!d || e.pointerId !== d.id) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    const snap = (v: number) => (e.shiftKey ? Math.round(v / 4) * 4 : Math.round(v))
    if (d.kind === 'size') {
      d.movedX ||= Math.abs(dx) >= 2
      d.movedY ||= Math.abs(dy) >= 2
      const w = Math.max(1, snap(d.startW + dx))
      const h = Math.max(1, snap(d.startH + dy))
      if (d.movedX) this.controller.setStyle(d.el, 'width', `${w}px`, { group: d.group })
      if (d.movedY) this.controller.setStyle(d.el, 'height', `${h}px`, { group: d.group })
      const r = d.el.getBoundingClientRect()
      this.readout = { text: `${formatSize(d.movedX ? w : r.width, d.movedY ? h : r.height)}`, x: e.clientX, y: e.clientY }
    } else {
      const delta = d.kind === 'padding-top' ? dy : d.kind === 'padding-bottom' ? -dy : d.kind === 'padding-left' ? dx : -dx
      const v = Math.max(0, snap(d.startValue + delta))
      this.controller.setStyle(d.el, d.kind, `${v}px`, { group: d.group })
      this.readout = { text: `${HANDLE_LABEL[d.kind]}: ${v} px`, x: e.clientX, y: e.clientY }
    }
    this.schedule()
  }

  private onHandleUp = (e: PointerEvent) => {
    if (this.drag && e.pointerId === this.drag.id) this.endDrag()
  }

  private endDrag() {
    const d = this.drag
    if (!d) return
    this.drag = null
    d.handle.removeEventListener('pointermove', this.onHandleMove)
    d.handle.removeEventListener('pointerup', this.onHandleUp)
    d.handle.removeEventListener('pointercancel', this.onHandleUp)
    try {
      d.handle.releasePointerCapture(d.id)
    } catch {
      /* already released */
    }
    d.unlock()
    this.readout = null
    this.controller.tick()
    this.schedule()
  }

  /* -------------------------------------------------------------- */
  /* Editing text in place                                           */
  /* -------------------------------------------------------------- */

  startEditing(el: HTMLElement) {
    if (!this.active || !canEditText(el)) return
    if (this.editing) this.finishEditing(true)
    const nodes = [...el.childNodes]
    this.editing = {
      el,
      nodes,
      data: nodes.map((n) => (n.nodeType === Node.TEXT_NODE ? (n as Text).data : '')),
      before: el.textContent ?? '',
      attr: el.getAttribute('contenteditable'),
    }
    try {
      el.contentEditable = 'plaintext-only'
    } catch {
      el.contentEditable = 'true'
    }
    el.addEventListener('blur', this.onEditBlur)
    el.focus({ preventScroll: true })
    const range = document.createRange()
    range.selectNodeContents(el)
    const selection = window.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
    this.controller.setEditing(el)
    this.announce('Editando o texto. Enter conclui, Esc cancela.')
    this.schedule()
  }

  private onEditBlur = () => this.finishEditing(true)

  /**
   * Puts back the exact text nodes React rendered (typing may have replaced
   * them) and writes the new text into them, so React can keep updating the
   * element later.
   */
  finishEditing(commit: boolean) {
    const ed = this.editing
    if (!ed) return
    this.editing = null
    const { el } = ed
    el.removeEventListener('blur', this.onEditBlur)
    const typed = (el.textContent ?? '').replace(/\s+/g, ' ').trim()
    el.replaceChildren(...ed.nodes)
    ed.nodes.forEach((n, i) => {
      if (n.nodeType === Node.TEXT_NODE) (n as Text).data = ed.data[i]
    })
    if (ed.attr === null) el.removeAttribute('contenteditable')
    else el.setAttribute('contenteditable', ed.attr)
    window.getSelection()?.removeAllRanges()
    this.controller.setEditing(null)

    const beforeText = ed.before.replace(/\s+/g, ' ').trim()
    if (commit && typed !== beforeText) {
      const texts = ed.nodes.filter((n): n is Text => n.nodeType === Node.TEXT_NODE)
      const target = texts.find((t) => t.data.trim()) ?? texts[0]
      const changed: { node: Text; before: string; after: string }[] = []
      for (const t of texts) {
        if (!t.data.trim() && t !== target) continue // spaces between an icon and the text stay
        const before = t.data
        let after = ''
        if (t === target) {
          const lead = /^\s*/.exec(before)?.[0] ?? ''
          const trail = /\s*$/.exec(before)?.[0] ?? ''
          after = `${lead}${typed}${trail}`
        }
        if (after !== before) {
          t.data = after
          changed.push({ node: t, before, after })
        }
      }
      this.controller.commitText(el, changed, beforeText, typed)
    }
    this.schedule()
  }

  /* -------------------------------------------------------------- */
  /* Drawing                                                         */
  /* -------------------------------------------------------------- */

  private update = () => {
    this.raf = 0
    if (!this.active) return
    const st = this.controller.getSnapshot()
    const s = this.section
    const L = this.layer.style
    // The layer covers the visible part of the canvas, wherever it is scrolled.
    L.width = `${s.clientWidth}px`
    L.height = `${s.clientHeight}px`
    L.transform = `translate(${s.scrollLeft}px, ${s.scrollTop}px)`
    const base = this.layer.getBoundingClientRect()

    let sel = st.selected
    if (sel && !sel.isConnected) {
      sel = null
      queueMicrotask(() => this.controller.select(null))
    }
    if (this.hovered && !this.hovered.isConnected) this.hovered = null
    if (this.panelHover && !this.panelHover.isConnected) this.panelHover = null

    const hover = this.panelHover ?? this.hovered
    this.drawBox(this.hoverBox, hover && hover !== sel && !this.drag ? hover : null, base)
    this.drawBox(this.selBox, sel, base, !!this.editing)
    this.drawHandles(sel, base)
    // Alt: distances to the hovered element, or to the edges of the preview frame.
    const frame = this.root.closest('[data-preview-frame]')
    const other = hover && hover !== sel ? hover : this.overCanvas ? frame : null
    this.drawGuides(this.alt && !this.drag ? sel : null, other, base)
    this.drawTooltip(!this.alt && !this.drag && !this.editing ? hover : null, base, st)
    this.drawChip(sel && !this.drag ? sel : null, base, hover === sel)
    this.drawReadout(base)
    this.drawHint(st)
  }

  private drawBox(box: BoxLayer, el: Inspectable | null, base: DOMRect, editing = false) {
    if (!el) {
      box.root.hidden = true
      return
    }
    box.root.hidden = false
    const m = readBox(el)
    const r = boxRects(m)
    place(box.margin, r.margin, base)
    box.margin.style.borderWidth = `${Math.max(0, m.margin.top)}px ${Math.max(0, m.margin.right)}px ${Math.max(0, m.margin.bottom)}px ${Math.max(0, m.margin.left)}px`
    place(box.border, r.border, base)
    box.border.style.borderWidth = `${m.borderWidth.top}px ${m.borderWidth.right}px ${m.borderWidth.bottom}px ${m.borderWidth.left}px`
    place(box.padding, r.padding, base)
    box.padding.style.borderWidth = `${m.padding.top}px ${m.padding.right}px ${m.padding.bottom}px ${m.padding.left}px`
    place(box.content, r.content, base)
    place(box.outline, r.border, base)
    box.outline.style.borderStyle = editing ? 'dashed' : 'solid'
  }

  private drawHandles(sel: Inspectable | null, base: DOMRect) {
    const all = Object.values(this.handles)
    if (!sel || this.editing || !(sel instanceof HTMLElement)) {
      for (const h of all) h.hidden = true
      return
    }
    const m = readBox(sel)
    const r = boxRects(m)
    const big = coarse()
    const display = getComputedStyle(sel).display
    const showPadding = r.border.width >= 20 && r.border.height >= 16
    const hitLong = big ? 32 : 24
    const hitShort = big ? 24 : 14
    const pos = (h: HTMLDivElement, cx: number, cy: number, w: number, hgt: number) => {
      h.hidden = false
      h.style.width = `${w}px`
      h.style.height = `${hgt}px`
      h.style.transform = `translate(${cx - base.left - w / 2}px, ${cy - base.top - hgt / 2}px)`
    }
    const p = r.padding
    const c = r.content
    const midX = c.x + c.width / 2
    const midY = c.y + c.height / 2
    const active = this.drag?.kind
    for (const kind of ['padding-top', 'padding-right', 'padding-bottom', 'padding-left'] as const) {
      const h = this.handles[kind]
      if (!showPadding || (active && active !== kind)) {
        h.hidden = true
        continue
      }
      if (kind === 'padding-top') pos(h, midX, p.y + m.padding.top / 2, hitLong, hitShort)
      if (kind === 'padding-bottom') pos(h, midX, p.y + p.height - m.padding.bottom / 2, hitLong, hitShort)
      if (kind === 'padding-left') pos(h, p.x + m.padding.left / 2, midY, hitShort, hitLong)
      if (kind === 'padding-right') pos(h, p.x + p.width - m.padding.right / 2, midY, hitShort, hitLong)
    }
    const corner = this.handles.size
    if (display === 'inline' || (active && active !== 'size')) corner.hidden = true
    else pos(corner, r.border.x + r.border.width, r.border.y + r.border.height, big ? 30 : 18, big ? 30 : 18)
  }

  private guidePool: HTMLDivElement[] = []

  private drawGuides(sel: Inspectable | null, other: Element | null, base: DOMRect) {
    for (const g of this.guidePool) g.hidden = true
    if (!sel || !other || sel === other) {
      this.guideBox.hidden = true
      return
    }
    const a = toRect(sel.getBoundingClientRect())
    const b = toRect(other.getBoundingClientRect())
    this.guideBox.hidden = false
    place(this.guideBox, b, base)
    let i = 0
    const take = (cls: string) => {
      let g = this.guidePool[i]
      if (!g) {
        g = div('absolute top-0 left-0', this.guides)
        this.guidePool.push(g)
      }
      i++
      g.className = cls
      g.hidden = false
      return g
    }
    for (const gd of distanceGuides(a, b)) {
      const horizontal = Math.abs(gd.y1 - gd.y2) < 0.5
      const line = take('absolute top-0 left-0 bg-error')
      line.textContent = ''
      if (horizontal) place(line, { x: Math.min(gd.x1, gd.x2), y: gd.y1 - 0.5, width: Math.abs(gd.x2 - gd.x1), height: 1 }, base)
      else place(line, { x: gd.x1 - 0.5, y: Math.min(gd.y1, gd.y2), width: 1, height: Math.abs(gd.y2 - gd.y1) }, base)
      const label = take('absolute top-0 left-0 rounded-sm bg-error px-1 font-mono text-2xs leading-4 whitespace-nowrap text-white shadow-sm')
      label.textContent = formatPx(gd.value)
      label.style.width = ''
      label.style.height = ''
      const lw = label.offsetWidth
      const lh = label.offsetHeight
      const mx = (gd.x1 + gd.x2) / 2
      const my = (gd.y1 + gd.y2) / 2
      const lx = horizontal ? mx - lw / 2 : mx + 4
      const ly = horizontal ? my - lh - 3 : my - lh / 2
      label.style.transform = `translate(${lx - base.left}px, ${ly - base.top}px)`
    }
  }

  private drawTooltip(el: Inspectable | null, base: DOMRect, st: InspectorState) {
    if (!el || coarse()) {
      this.tip.hidden = true
      this.tipFor = null
      return
    }
    if (el !== this.tipFor || this.tipRev !== st.rev) {
      this.tipFor = el
      this.tipRev = st.rev
      this.fillTooltip(el)
    }
    this.tip.hidden = false
    const r = el.getBoundingClientRect()
    const tw = this.tip.offsetWidth
    const th = this.tip.offsetHeight
    const W = base.width
    const H = base.height
    const left = r.left - base.left
    const right = r.right - base.left
    const top = r.top - base.top
    const bottom = r.bottom - base.top
    const clampX = (v: number) => Math.max(6, Math.min(v, W - tw - 6))
    const clampY = (v: number) => Math.max(4, Math.min(v, H - th - 4))
    // Below, else above, else beside the element (like DevTools), else over it.
    let x = clampX(left)
    let y = bottom + 8
    if (y + th > H - 4) {
      if (top - th - 8 >= 4) y = top - th - 8
      else if (right + 10 + tw <= W - 6) {
        x = right + 10
        y = clampY(top)
      } else if (left - 10 - tw >= 6) {
        x = left - 10 - tw
        y = clampY(top)
      } else y = clampY(top + 8)
    }
    this.tip.style.transform = `translate(${x}px, ${y}px)`
  }

  private fillTooltip(el: Inspectable) {
    const tip = this.tip
    tip.replaceChildren()
    const cs = getComputedStyle(el)
    const r = el.getBoundingClientRect()
    const head = div('flex items-baseline gap-2', tip)
    span('font-mono font-medium text-primary-emphasis', tagOf(el), head)
    const cls = classesOf(el)
    if (cls.length) span('min-w-0 truncate font-mono text-fg-muted', truncate(`.${cls.join('.')}`, 34), head)
    span('ml-auto shrink-0 pl-2 font-mono text-fg-subtle tabular-nums', formatSize(r.width, r.height), head)

    const rows = div('grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5', tip)
    const row = (label: string, value: string, swatch?: string) => {
      span('text-fg-subtle', label, rows)
      const v = div('flex min-w-0 items-center gap-1.5 font-mono text-fg', rows)
      if (swatch) {
        const sw = span('inline-block size-2.5 shrink-0 rounded-xs border border-border-strong', '', v)
        sw.style.background = swatch
      }
      span('truncate', value, v)
    }
    const text = hasText(el)
    if (text) {
      const fg = parseColor(cs.color)
      if (fg) row('Cor', describeColor(fg), cs.color)
      const family = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim()
      row('Fonte', `${formatPx(parseFloat(cs.fontSize))} px · ${cs.fontWeight} · ${truncate(family, 18)}`)
    }
    const bg = parseColor(cs.backgroundColor)
    if (bg && bg.a > 0) row('Fundo', describeColor(bg), cs.backgroundColor)
    const sides = (t: string, ri: string, b: string, l: string) => {
      const v = [t, ri, b, l].map((x) => formatPx(parseFloat(x) || 0))
      if (v.every((x) => x === '0')) return ''
      if (v[0] === v[2] && v[1] === v[3]) return v[0] === v[1] ? `${v[0]} px` : `${v[0]} · ${v[1]} px`
      return `${v.join(' · ')} px`
    }
    const pad = sides(cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft)
    if (pad) row('Espaço interno', pad)
    const mar = sides(cs.marginTop, cs.marginRight, cs.marginBottom, cs.marginLeft)
    if (mar) row('Margem', mar)

    span('inscription mt-1 border-t border-border pt-1.5 text-fg-subtle', 'Acessibilidade', tip)
    const a11y = div('grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5', tip)
    const arow = (label: string, build: (v: HTMLElement) => void) => {
      span('text-fg-subtle', label, a11y)
      build(div('flex min-w-0 items-center gap-1.5 text-fg', a11y))
    }
    if (text) {
      const c = textContrast(el)
      if (c)
        arow('Contraste', (v) => {
          span('font-mono', `Aa ${formatRatio(c.ratio)}`, v)
          span(
            c.level === 'baixo' ? 'rounded-xs bg-error/16 px-1 font-medium text-error' : 'rounded-xs bg-success/16 px-1 font-medium text-success',
            c.level === 'baixo' ? 'baixo' : c.level,
            v,
          )
          if (c.approximate) span('text-fg-subtle', 'aprox.', v)
        })
    }
    const name = nameOf(el)
    arow('Nome', (v) => span(name ? 'truncate' : 'text-fg-subtle', name ? truncate(name, 36) : 'sem nome', v))
    arow('Função', (v) => span('truncate', describeRole(el), v))
    arow('Foco pelo teclado', (v) => span('', isFocusable(el) ? 'sim' : 'não', v))
  }

  private drawChip(sel: Inspectable | null, base: DOMRect, hoveringSelected: boolean) {
    if (!sel || (hoveringSelected && !coarse() && !this.alt)) {
      this.chip.hidden = true
      return
    }
    const r = sel.getBoundingClientRect()
    this.chip.hidden = false
    this.chip.textContent = `${shortLabel(sel)} · ${formatSize(r.width, r.height)}`
    const cw = this.chip.offsetWidth
    const ch = this.chip.offsetHeight
    const x = Math.max(4, Math.min(r.left - base.left, base.width - cw - 4))
    let y = r.top - base.top - ch - 4
    if (y < 4) y = Math.min(base.height - ch - 4, r.bottom - base.top + 4)
    this.chip.style.transform = `translate(${x}px, ${y}px)`
  }

  private drawReadout(base: DOMRect) {
    const r = this.readout
    if (!r) {
      this.readoutEl.hidden = true
      return
    }
    this.readoutEl.hidden = false
    this.readoutEl.textContent = r.text
    const w = this.readoutEl.offsetWidth
    const h = this.readoutEl.offsetHeight
    const x = Math.max(4, Math.min(r.x - base.left + 14, base.width - w - 4))
    const y = Math.max(4, Math.min(r.y - base.top + 16, base.height - h - 4))
    this.readoutEl.style.transform = `translate(${x}px, ${y}px)`
  }

  private drawHint(st: InspectorState) {
    let text = ''
    if (this.message && this.message.until > Date.now()) text = this.message.text
    else if (this.editing) text = 'Digite o novo texto. Enter conclui, Esc cancela.'
    else if (this.drag) text = 'Segure Shift para mudar de 4 em 4 px.'
    else if (!st.selected && !this.introDone)
      text = coarse() ? 'Toque num elemento para ver as medidas e editar.' : 'Passe o mouse para ver as medidas; clique para editar.'
    else if (this.alt) text = 'Alt: distâncias até o elemento sob o mouse ou até a borda.'
    this.hint.hidden = !text
    this.hint.textContent = text
    // Keep the hint off the element being edited: move it to the bottom when that sits at the top.
    const sel = st.selected
    let low = false
    if (text && sel) {
      const base = this.layer.getBoundingClientRect()
      low = sel.getBoundingClientRect().top - base.top < this.hint.offsetHeight + 16
    }
    this.hint.classList.toggle('top-2', !low)
    this.hint.classList.toggle('bottom-2', low)
  }
}
