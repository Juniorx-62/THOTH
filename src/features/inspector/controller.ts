/**
 * The inspector's state and its list of changes (like the DevTools "Changes"
 * tab). Edits are applied straight to the preview's DOM as inline styles,
 * classes or text, and every one can be undone. Nothing is saved: changes live
 * only in this preview and are reverted before the component re-renders with
 * new props.
 */
import { readableSelector, shortLabel, tagOf, truncate, type Inspectable } from './describe'

export type { Inspectable } from './describe'

interface BaseChange {
  id: number
  el: Inspectable
  /** Changes made by one drag share a group, so they coalesce into one entry. */
  group?: number
}

export interface StyleChange extends BaseChange {
  kind: 'style'
  prop: string
  /** Inline value before the first edit ('' = none) and its priority. */
  before: string
  beforePriority: string
  /** Computed value before the first edit, for the readable list. */
  computedBefore: string
  /** Inline value now (as the browser serialises it). */
  after: string
}

export interface ClassChange extends BaseChange {
  kind: 'class'
  cls: string
  on: boolean
  before: string
  after: string
}

export interface TextChange extends BaseChange {
  kind: 'text'
  el: HTMLElement
  nodes: { node: Text; before: string; after: string }[]
  beforeText: string
  afterText: string
}

export type Change = StyleChange | ClassChange | TextChange

export interface InspectorState {
  enabled: boolean
  selected: Inspectable | null
  /** Element whose text is being edited in place. */
  editing: HTMLElement | null
  changes: readonly Change[]
  /** Bumps on every edit and layout tick, so panels re-read computed styles. */
  rev: number
}

/** Hooks the canvas overlay registers, so panels can trigger canvas actions. */
export interface OverlayActions {
  editText?: (el: HTMLElement) => void
  focusCanvas?: () => void
  /** Highlights an element on the canvas while the pointer is over its name in a panel. */
  previewHover?: (el: Inspectable | null) => void
}

export class InspectorController {
  private state: InspectorState = { enabled: false, selected: null, editing: null, changes: [], rev: 0 }
  private listeners = new Set<() => void>()
  private frame = 0
  private nextId = 1
  private nextGroup = 1
  private known = new WeakMap<Element, string[]>()
  /** The preview root (the element the component renders into). */
  root: HTMLElement | null = null
  actions: OverlayActions = {}

  subscribe = (fn: () => void) => {
    this.listeners.add(fn)
    return () => {
      this.listeners.delete(fn)
    }
  }

  getSnapshot = (): InspectorState => this.state

  private notify = () => {
    this.frame = 0
    for (const fn of [...this.listeners]) fn()
  }

  /** Updates the state; `sync` notifies now, otherwise once per animation frame (drags). */
  private set(patch: Partial<InspectorState>, sync = true) {
    this.state = { ...this.state, ...patch, rev: this.state.rev + 1 }
    if (sync || typeof requestAnimationFrame === 'undefined') {
      if (this.frame) cancelAnimationFrame(this.frame)
      this.notify()
    } else if (!this.frame) this.frame = requestAnimationFrame(this.notify)
  }

  /** Layout changed (resize, scroll, animation): panels refresh their numbers. */
  tick() {
    this.set({}, false)
  }

  setEnabled(enabled: boolean) {
    if (enabled === this.state.enabled) return
    this.set({ enabled, editing: enabled ? this.state.editing : null })
  }

  toggle() {
    this.setEnabled(!this.state.enabled)
  }

  select(el: Inspectable | null) {
    if (el === this.state.selected) return
    if (el && !this.known.has(el)) this.known.set(el, (el.getAttribute('class') ?? '').split(/\s+/).filter(Boolean))
    this.set({ selected: el })
  }

  setEditing(el: HTMLElement | null) {
    if (el !== this.state.editing) this.set({ editing: el })
  }

  /** A new group id: pass it to every setStyle of one drag. */
  beginGroup(): number {
    return this.nextGroup++
  }

  /* -------------------------------------------------------------- */
  /* Edits                                                           */
  /* -------------------------------------------------------------- */

  /**
   * Sets one inline style. '' removes the inline value. Returns false when the
   * browser rejects the value (typo, unknown unit).
   */
  setStyle(el: Inspectable, prop: string, value: string, opts: { group?: number; sync?: boolean } = {}): boolean {
    const style = el.style
    const prevValue = style.getPropertyValue(prop)
    const prevPriority = style.getPropertyPriority(prop)
    const computedBefore = getComputedStyle(el).getPropertyValue(prop)
    const v = value.trim()
    if (v) {
      style.setProperty(prop, v)
      if (!style.getPropertyValue(prop)) {
        // Rejected: put back what was there.
        if (prevValue) style.setProperty(prop, prevValue, prevPriority)
        return false
      }
    } else style.removeProperty(prop)
    const after = style.getPropertyValue(prop)

    const changes = [...this.state.changes]
    const last = changes[changes.length - 1]
    let idx = -1
    if (last?.kind === 'style' && last.el === el && last.prop === prop) idx = changes.length - 1
    else if (opts.group !== undefined)
      idx = changes.findIndex((c) => c.kind === 'style' && c.group === opts.group && c.el === el && c.prop === prop)

    if (idx >= 0) {
      const c = changes[idx] as StyleChange
      if (after === c.before && !c.beforePriority) changes.splice(idx, 1)
      else changes[idx] = { ...c, after }
    } else if (after !== prevValue) {
      changes.push({
        id: this.nextId++,
        kind: 'style',
        el,
        prop,
        before: prevValue,
        beforePriority: prevPriority,
        computedBefore,
        after,
        group: opts.group,
      })
    }
    this.set({ changes }, opts.sync ?? opts.group === undefined)
    return true
  }

  /** True when the inspector changed this property on this element. */
  isChanged(el: Inspectable, prop: string): boolean {
    return this.state.changes.some((c) => c.kind === 'style' && c.el === el && c.prop === prop)
  }

  /** Puts one property back as it was before the inspector touched it. */
  resetStyle(el: Inspectable, prop: string) {
    const mine = this.state.changes.filter((c): c is StyleChange => c.kind === 'style' && c.el === el && c.prop === prop)
    if (!mine.length) return
    const first = mine[0]
    if (first.before) el.style.setProperty(prop, first.before, first.beforePriority)
    else el.style.removeProperty(prop)
    this.set({ changes: this.state.changes.filter((c) => !mine.includes(c as StyleChange)) })
  }

  /** Every class this element had or got, so one turned off can be turned back on. */
  knownClasses(el: Inspectable): string[] {
    const base = this.known.get(el) ?? []
    const now = (el.getAttribute('class') ?? '').split(/\s+/).filter(Boolean)
    return [...new Set([...base, ...now])]
  }

  setClass(el: Inspectable, cls: string, on: boolean) {
    if (el.classList.contains(cls) === on) return
    const before = el.getAttribute('class') ?? ''
    el.classList.toggle(cls, on)
    const after = el.getAttribute('class') ?? ''
    const known = this.known.get(el) ?? []
    if (!known.includes(cls)) this.known.set(el, [...known, cls])
    this.set({ changes: [...this.state.changes, { id: this.nextId++, kind: 'class', el, cls, on, before, after }] })
  }

  commitText(el: HTMLElement, nodes: TextChange['nodes'], beforeText: string, afterText: string) {
    if (!nodes.length) return
    this.set({ changes: [...this.state.changes, { id: this.nextId++, kind: 'text', el, nodes, beforeText, afterText }] })
  }

  /** Undoes the last change. */
  undo() {
    const changes = [...this.state.changes]
    const last = changes.pop()
    if (!last) return
    revert(last)
    this.set({ changes })
  }

  /** Undoes everything, newest first. Returns how many changes there were. */
  undoAll(): number {
    const n = this.state.changes.length
    if (!n) return 0
    for (let i = n - 1; i >= 0; i--) revert(this.state.changes[i])
    this.set({ changes: [], editing: null })
    return n
  }

  /* -------------------------------------------------------------- */
  /* Reading the changes                                             */
  /* -------------------------------------------------------------- */

  /** Net style values per element (props that came back to the original are left out). */
  private netStyles() {
    const byEl = new Map<Inspectable, Map<string, { before: string; after: string }>>()
    for (const c of this.state.changes) {
      if (c.kind !== 'style') continue
      const props = byEl.get(c.el) ?? new Map()
      const prev = props.get(c.prop)
      props.set(c.prop, { before: prev ? prev.before : c.before, after: c.after })
      byEl.set(c.el, props)
    }
    return byEl
  }

  /** CSS with the changed declarations, grouped by a readable selector. */
  cssText(componentName?: string): string {
    const root = this.root
    const styles = this.netStyles()
    const els: Inspectable[] = []
    for (const c of this.state.changes) if (!els.includes(c.el)) els.push(c.el)
    const blocks: string[] = []
    for (const el of els) {
      const lines: string[] = []
      for (const [prop, { before, after }] of styles.get(el) ?? []) if (after !== before && after) lines.push(`  ${prop}: ${after};`)
      const removedProps = [...(styles.get(el) ?? [])].filter(([, v]) => !v.after && v.before).map(([p]) => p)
      if (removedProps.length) lines.push(`  /* sem valor próprio agora: ${removedProps.join(', ')} */`)
      const classChanges = this.state.changes.filter((c): c is ClassChange => c.kind === 'class' && c.el === el)
      if (classChanges.length) {
        const net = new Map<string, boolean>()
        for (const c of classChanges) net.set(c.cls, c.on)
        lines.push(`  /* classes: ${[...net].map(([cls, on]) => `${on ? '+' : '−'}${cls}`).join(' ')} */`)
      }
      const texts = this.state.changes.filter((c): c is TextChange => c.kind === 'text' && c.el === el)
      if (texts.length) lines.push(`  /* texto: “${truncate(texts[0].beforeText, 60)}” → “${truncate(texts[texts.length - 1].afterText, 60)}” */`)
      if (!lines.length) continue
      const selector = readableSelector(root, el)
      // A bare tag ("div") would hit every element of that kind once pasted:
      // say which element it was, so people can write their own selector.
      const cls = el.getAttribute('class')?.trim()
      const note = /^[a-z][a-z0-9-]*$/i.test(selector)
        ? `/* “${selector}” sozinho pega todo ${selector} da página: troque por um seletor do seu projeto. Elemento alterado: <${tagOf(el)}${cls ? ` class="${truncate(cls, 80)}"` : ''}> */\n`
        : ''
      blocks.push(`${note}${selector} {\n${lines.join('\n')}\n}`)
    }
    if (!blocks.length) return ''
    const head = `/* Alterações feitas no inspetor do THOTH${componentName ? ` (${componentName})` : ''}. Elas valem só na prévia: leve-as para o seu CSS ou para as classes do componente. */`
    return `${head}\n\n${blocks.join('\n\n')}\n`
  }
}

/** Reverts one change, unless something else changed the same thing since. */
function revert(c: Change) {
  if (c.kind === 'style') {
    if (c.el.style.getPropertyValue(c.prop) !== c.after) return
    if (c.before) c.el.style.setProperty(c.prop, c.before, c.beforePriority)
    else c.el.style.removeProperty(c.prop)
  } else if (c.kind === 'class') {
    if ((c.el.getAttribute('class') ?? '') !== c.after) return
    if (c.before) c.el.setAttribute('class', c.before)
    else c.el.removeAttribute('class')
  } else {
    for (const n of c.nodes) if (n.node.parentNode === c.el && n.node.data === n.after) n.node.data = n.before
  }
}

/** One line for the "Alterações" list. */
export function describeChange(c: Change): { target: string; text: string } {
  const target = shortLabel(c.el)
  if (c.kind === 'style') {
    const from = c.computedBefore || c.before || 'nada'
    return { target, text: c.after ? `${c.prop}: ${truncate(from, 28)} → ${truncate(c.after, 28)}` : `${c.prop}: volta ao valor das classes` }
  }
  if (c.kind === 'class') return { target, text: c.on ? `classe ${c.cls} ligada` : `classe ${c.cls} desligada` }
  return { target: tagOf(c.el), text: `texto: “${truncate(c.beforeText, 24)}” → “${truncate(c.afterText, 24)}”` }
}
