import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon, ArrowLeftRightIcon, Calendar03Icon } from '@hugeicons/core-free-icons'
import { motion, useReducedMotionConfig } from 'motion/react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/* Measure before paint in the browser; on the server, fall back to a plain effect. */
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export type KanbanTagTone = 'neutral' | 'primary' | 'success' | 'warning' | 'error' | 'info'

export interface KanbanTag {
  label: string
  tone?: KanbanTagTone
}

export interface KanbanCard {
  id: string
  title: string
  tags?: KanbanTag[]
  /** Person responsible: their photo when `assigneePhoto` is set, otherwise their initials. */
  assignee?: string
  /** URL of the responsible person's photo. */
  assigneePhoto?: string
  /** Due date as "YYYY-MM-DD". */
  due?: string
}

export interface KanbanColumn {
  id: string
  title: string
  /** Work-in-progress limit: above it, the column shows a warning. */
  limit?: number
  /** Finished work: due dates in this column no longer warn. */
  done?: boolean
  cards: KanbanCard[]
}

export interface KanbanMove {
  cardId: string
  from: { columnId: string; index: number }
  to: { columnId: string; index: number }
}

export interface KanbanProps {
  /** Controlled columns; pair with onChange. */
  columns?: KanbanColumn[]
  /** Starting columns when the board manages its own state. */
  defaultColumns?: KanbanColumn[]
  onChange?: (columns: KanbanColumn[], move: KanbanMove) => void
  /** Accessible name of the board. */
  label?: string
  density?: 'comfortable' | 'compact'
  /** Show the drag and keyboard instructions above the board (screen readers always get them). */
  showHint?: boolean
  /** "Today" for due dates, as "YYYY-MM-DD". Defaults to the real date. */
  today?: string
  className?: string
}

type Pos = { col: number; index: number }
type Drag = {
  mode: 'pointer' | 'keyboard'
  cardId: string
  from: Pos
  to: Pos
  /** Pointer only: grab offset and size of the card. */
  dx: number
  dy: number
  width: number
  height: number
}

const tagTones: Record<KanbanTagTone, string> = {
  neutral: 'bg-muted text-fg-muted',
  primary: 'bg-primary/12 text-primary-emphasis',
  success: 'bg-success/12 text-success',
  warning: 'bg-warning/12 text-warning',
  error: 'bg-error/12 text-error',
  info: 'bg-info/12 text-info',
}

/* Initials colours come from the chart palette so they follow the theme. */
const avatarTones = ['bg-chart-1/20 text-chart-1', 'bg-chart-2/20 text-chart-2', 'bg-chart-3/20 text-chart-3', 'bg-chart-4/20 text-chart-4', 'bg-chart-5/25 text-fg-muted']

const initials = (name: string) => {
  const words = name.split(/\s+/).filter(Boolean)
  return ((words[0]?.[0] ?? '') + (words.length > 1 ? words[words.length - 1][0] : (words[0]?.[1] ?? ''))).toUpperCase()
}
const toneFor = (name: string) => {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0
  return avatarTones[Math.abs(h) % avatarTones.length]
}

const parseDay = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}
const startOfToday = () => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}
const shortDate = (d: Date) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })

function dueInfo(due: string, today: Date, done: boolean) {
  const date = parseDay(due)
  const days = Math.round((date.getTime() - today.getTime()) / 86_400_000)
  if (done) return { text: shortDate(date), spoken: `Prazo: ${shortDate(date)}`, tone: 'text-fg-subtle' }
  if (days < 0) return { text: `Atrasado · ${shortDate(date)}`, spoken: `Atrasado desde ${shortDate(date)}`, tone: 'text-error' }
  if (days === 0) return { text: 'Vence hoje', spoken: 'Vence hoje', tone: 'text-warning' }
  if (days === 1) return { text: 'Vence amanhã', spoken: 'Vence amanhã', tone: 'text-fg-muted' }
  return { text: shortDate(date), spoken: `Vence em ${shortDate(date)}`, tone: 'text-fg-muted' }
}

/**
 * Reduced motion from the OS or from a surrounding <MotionConfig reducedMotion="always">.
 * The OS setting is read after mount, so the server HTML and the first render match.
 */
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

/** A copy of the columns with one card moved. `to.index` counts without the moving card. */
function moveCard(cols: KanbanColumn[], from: Pos, to: Pos) {
  const next = cols.map((c) => ({ ...c, cards: [...c.cards] }))
  const [card] = next[from.col]?.cards.splice(from.index, 1) ?? []
  if (!card || !next[to.col]) return cols
  next[to.col].cards.splice(Math.min(to.index, next[to.col].cards.length), 0, card)
  return next
}

const overLimit = (c: KanbanColumn) => c.limit !== undefined && c.cards.length > c.limit
const countText = (n: number) => `${n} ${n === 1 ? 'cartão' : 'cartões'}`

function CardBody({ card, today, done, compact }: { card: KanbanCard; today: Date; done: boolean; compact: boolean }) {
  const due = card.due ? dueInfo(card.due, today, done) : null
  return (
    <div className={cx('flex flex-col', compact ? 'gap-1.5 p-2.5' : 'gap-2.5 p-3')}>
      {/* Right padding leaves room for the "move to" button in the corner. */}
      <p className={cx('pr-6 text-sm leading-snug font-medium', done ? 'text-fg-muted' : 'text-fg')}>{card.title}</p>
      {card.tags && card.tags.length > 0 && (
        <span className="flex flex-wrap gap-1">
          {card.tags.map((t) => (
            <span key={t.label} className={cx('rounded px-1.5 py-0.5 text-2xs leading-none font-medium', tagTones[t.tone ?? 'neutral'])}>
              {t.label}
            </span>
          ))}
        </span>
      )}
      {(due || card.assignee) && (
        <span className="flex items-center justify-between gap-2">
          {due ? (
            <span className={cx('inline-flex items-center gap-1 text-xs', due.tone)}>
              <HugeiconsIcon icon={Calendar03Icon} className="size-3.5 shrink-0" aria-hidden />
              <span aria-hidden>{due.text}</span>
              <span className="sr-only">{due.spoken}</span>
            </span>
          ) : (
            <span />
          )}
          {card.assignee && (
            <span
              title={card.assignee}
              className={cx(
                'grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold',
                compact ? 'size-5 text-3xs' : 'size-6 text-2xs',
                card.assigneePhoto ? 'bg-muted' : toneFor(card.assignee),
              )}
            >
              {card.assigneePhoto ? (
                <img src={card.assigneePhoto} alt="" width={24} height={24} loading="lazy" decoding="async" draggable={false} className="size-full object-cover" />
              ) : (
                <span aria-hidden>{initials(card.assignee)}</span>
              )}
              <span className="sr-only">Responsável: {card.assignee}</span>
            </span>
          )}
        </span>
      )}
    </div>
  )
}

/**
 * Kanban board: columns of cards you can drag with the mouse or a finger
 * (long press), or move with the keyboard — Space picks a card up, the arrows
 * choose the place, Space drops it and Esc cancels. Every step is announced
 * in a live region. On narrow screens the columns scroll sideways with snap.
 */
export function Kanban({
  columns,
  defaultColumns,
  onChange,
  label = 'Quadro de tarefas',
  density = 'comfortable',
  showHint = true,
  today,
  className,
}: KanbanProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const reduce = usePrefersReducedMotion()
  const [inner, setInner] = useState<KanbanColumn[]>(defaultColumns ?? [])
  const cols = columns ?? inner
  const [drag, setDragState] = useState<Drag | null>(null)
  const [message, setMessage] = useState('')
  const dragRef = useRef<Drag | null>(null)
  const colsRef = useRef(cols)
  colsRef.current = cols
  const boardRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const ghostRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const focusAfter = useRef<string | null>(null)
  const stopPointer = useRef<(() => void) | null>(null)
  const todayDate = useMemo(() => (today ? parseDay(today) : startOfToday()), [today])
  const compact = density === 'compact'

  const setDrag = (next: Drag | null) => {
    dragRef.current = next
    setDragState(next)
  }
  // Repeating the same text would not be read again, so nudge it.
  const announce = (text: string) => setMessage((m) => (m === text ? `${text} ` : text))
  const where = (list: KanbanColumn[], p: Pos) => `coluna ${list[p.col].title}, posição ${p.index + 1} de ${list[p.col].cards.length}`
  const limitNote = (c: KanbanColumn) => (overLimit(c) ? ` Atenção: a coluna ${c.title} passou do limite de ${c.limit} cartões.` : '')

  const commit = (from: Pos, to: Pos) => {
    const list = colsRef.current
    const next = moveCard(list, from, to)
    const card = list[from.col].cards[from.index]
    if (columns === undefined) setInner(next)
    onChange?.(next, { cardId: card.id, from: { columnId: list[from.col].id, index: from.index }, to: { columnId: list[to.col].id, index: to.index } })
    return next
  }
  const samePlace = (d: Drag) => d.from.col === d.to.col && d.from.index === d.to.index

  /* ------------------------------ keyboard ------------------------------ */

  const focusCard = (id: string) => {
    boardRef.current?.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(id)}"] [data-card]`)?.focus()
  }
  // After a move the card may live in another column (a new element): give focus back.
  useIsoLayoutEffect(() => {
    if (!focusAfter.current) return
    const id = focusAfter.current
    focusAfter.current = null
    focusCard(id)
  })

  const pickUp = (p: Pos) => {
    const card = cols[p.col].cards[p.index]
    setDrag({ mode: 'keyboard', cardId: card.id, from: p, to: p, dx: 0, dy: 0, width: 0, height: 0 })
    announce(`Cartão "${card.title}" pego, na ${where(cols, p)}. Use as setas para mover, Espaço para soltar ou Esc para cancelar.`)
  }

  const dropKeyboard = () => {
    const d = dragRef.current
    if (!d) return
    const title = cols[d.from.col].cards[d.from.index].title
    setDrag(null)
    focusAfter.current = d.cardId
    if (samePlace(d)) return announce(`Cartão "${title}" solto no mesmo lugar.`)
    const next = commit(d.from, d.to)
    announce(`Cartão "${title}" solto na ${where(next, d.to)}.${limitNote(next[d.to.col])}`)
  }

  const cancel = () => {
    const d = dragRef.current
    if (!d) return
    const title = cols[d.from.col].cards[d.from.index].title
    setDrag(null)
    if (d.mode === 'keyboard') focusAfter.current = d.cardId
    announce(`Movimento cancelado. O cartão "${title}" voltou para a ${where(cols, d.from)}.`)
  }

  const moveBy = (key: string) => {
    const d = dragRef.current
    if (!d) return
    const room = (col: number) => cols[col].cards.length - (col === d.from.col ? 1 : 0)
    let { col, index } = d.to
    if (key === 'ArrowUp') index = Math.max(0, index - 1)
    else if (key === 'ArrowDown') index = Math.min(room(col), index + 1)
    else if (key === 'Home') index = 0
    else if (key === 'End') index = room(col)
    else {
      const next = col + (key === 'ArrowLeft' ? -1 : 1)
      if (next < 0 || next >= cols.length) return announce(key === 'ArrowLeft' ? 'Esta já é a primeira coluna.' : 'Esta já é a última coluna.')
      col = next
      index = Math.min(index, room(next))
    }
    if (col === d.to.col && index === d.to.index) return announce(index === 0 ? 'O cartão já está no topo da coluna.' : 'O cartão já está no fim da coluna.')
    const moved = { ...d, to: { col, index } }
    setDrag(moved)
    focusAfter.current = d.cardId
    const view = moveCard(cols, d.from, moved.to)
    announce(`${where(view, moved.to)}.${limitNote(view[col])}`)
  }

  /** Single-pointer alternative: send the card to the end of another column. */
  const moveTo = (from: Pos, col: number) => {
    if (Number.isNaN(col) || col === from.col || !cols[col]) return
    const title = cols[from.col].cards[from.index].title
    const to = { col, index: cols[col].cards.length }
    const next = commit(from, to)
    announce(`Cartão "${title}" movido para a ${where(next, to)}.${limitNote(next[col])}`)
  }

  const onCardKeyDown = (e: KeyboardEvent<HTMLElement>, p: Pos) => {
    const d = dragRef.current
    if (d?.mode === 'keyboard') {
      if (e.key === ' ' || e.key === 'Enter') dropKeyboard()
      else if (e.key === 'Escape') cancel()
      else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) moveBy(e.key)
      else {
        if (e.key === 'Tab') cancel()
        return
      }
      e.preventDefault()
      return
    }
    if (d) return
    if (e.key === ' ') {
      e.preventDefault()
      return pickUp(p)
    }
    // Without a card in hand, the arrows walk between cards.
    let target: Pos | null = null
    if (e.key === 'ArrowDown' && p.index < cols[p.col].cards.length - 1) target = { col: p.col, index: p.index + 1 }
    else if (e.key === 'ArrowUp' && p.index > 0) target = { col: p.col, index: p.index - 1 }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const step = e.key === 'ArrowRight' ? 1 : -1
      for (let c = p.col + step; c >= 0 && c < cols.length; c += step)
        if (cols[c].cards.length) {
          target = { col: c, index: Math.min(p.index, cols[c].cards.length - 1) }
          break
        }
    }
    if (!target) return
    e.preventDefault()
    focusCard(cols[target.col].cards[target.index].id)
  }

  // A click outside the board while a card is held by keyboard cancels the move.
  useEffect(() => {
    if (drag?.mode !== 'keyboard') return
    const onDown = (e: globalThis.PointerEvent) => {
      if (!boardRef.current?.contains(e.target as Node)) cancel()
    }
    window.addEventListener('pointerdown', onDown)
    return () => window.removeEventListener('pointerdown', onDown)
  })

  /* ------------------------------- pointer ------------------------------ */

  /** Column and slot under the pointer, read from the layout (not from transforms). */
  const locate = (x: number, y: number, d: Drag): Pos => {
    const columnsEls = [...(boardRef.current?.querySelectorAll<HTMLElement>('[data-column-index]') ?? [])]
    let col = d.to.col
    let best = Number.POSITIVE_INFINITY
    for (const el of columnsEls) {
      const r = el.getBoundingClientRect()
      const dist = x < r.left ? r.left - x : x > r.right ? x - r.right : 0
      if (dist < best) {
        best = dist
        col = Number(el.dataset.columnIndex)
      }
    }
    const list = columnsEls[col]?.querySelector<HTMLElement>('[data-card-list]')
    if (!list) return d.to
    const top = list.getBoundingClientRect().top
    let index = 0
    for (const el of list.querySelectorAll<HTMLElement>('[data-card-id]')) {
      if (el.dataset.cardId === d.cardId) continue
      if (y > top + el.offsetTop + el.offsetHeight / 2) index++
    }
    return { col, index }
  }

  const retarget = () => {
    const d = dragRef.current
    if (!d || d.mode !== 'pointer') return
    const to = locate(pointer.current.x, pointer.current.y, d)
    if (to.col !== d.to.col || to.index !== d.to.index) setDrag({ ...d, to })
  }

  const placeGhost = () => {
    const d = dragRef.current
    const el = ghostRef.current
    if (!d || !el) return
    el.style.transform = `translate(${pointer.current.x - d.dx}px, ${pointer.current.y - d.dy}px)${reduce ? '' : ' rotate(1.5deg)'}`
  }
  useIsoLayoutEffect(placeGhost)

  const onCardPointerDown = (e: ReactPointerEvent<HTMLElement>, p: Pos) => {
    if (e.button !== 0 || dragRef.current) return
    const card = cols[p.col].cards[p.index]
    const rect = e.currentTarget.getBoundingClientRect()
    const start = { x: e.clientX, y: e.clientY }
    const touch = e.pointerType !== 'mouse'
    const id = e.pointerId
    let started = false
    let frame = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    pointer.current = { ...start }

    // Near the left or right edge, the board scrolls by itself.
    const edgeScroll = () => {
      const sc = scrollerRef.current
      if (sc && dragRef.current) {
        const r = sc.getBoundingClientRect()
        const { x } = pointer.current
        const v = x < r.left + 48 ? -(r.left + 48 - x) / 3 : x > r.right - 48 ? (x - (r.right - 48)) / 3 : 0
        if (v) {
          sc.scrollLeft += Math.max(-18, Math.min(18, v))
          retarget()
        }
      }
      frame = requestAnimationFrame(edgeScroll)
    }
    const begin = () => {
      started = true
      window.getSelection()?.removeAllRanges()
      setDrag({ mode: 'pointer', cardId: card.id, from: p, to: p, dx: start.x - rect.left, dy: start.y - rect.top, width: rect.width, height: rect.height })
      frame = requestAnimationFrame(edgeScroll)
    }
    const stop = () => {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onCancel)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('touchmove', blockScroll)
      window.removeEventListener('scroll', retarget, true)
      window.removeEventListener('contextmenu', blockMenu)
      stopPointer.current = null
    }
    const onMove = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== id) return
      pointer.current = { x: ev.clientX, y: ev.clientY }
      if (!started) {
        const moved = Math.hypot(ev.clientX - start.x, ev.clientY - start.y)
        // A finger that moves before the long press is scrolling, not dragging.
        if (touch && moved > 8) stop()
        else if (!touch && moved > 4) begin()
        return
      }
      placeGhost()
      retarget()
    }
    const onUp = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== id) return
      stop()
      const d = dragRef.current
      if (!started || !d) return
      setDrag(null)
      if (samePlace(d)) return
      const next = commit(d.from, d.to)
      announce(`Cartão "${card.title}" movido para a ${where(next, d.to)}.${limitNote(next[d.to.col])}`)
    }
    const onCancel = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== id) return
      stop()
      if (started) setDrag(null)
    }
    const onKey = (ev: globalThis.KeyboardEvent) => {
      if (ev.key !== 'Escape' || !started) return
      ev.preventDefault()
      ev.stopPropagation()
      stop()
      cancel()
    }
    const blockScroll = (ev: TouchEvent) => {
      if (started) ev.preventDefault()
    }
    const blockMenu = (ev: Event) => ev.preventDefault()

    if (touch) timer = setTimeout(begin, 260)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onCancel)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('scroll', retarget, true)
    if (touch) {
      window.addEventListener('touchmove', blockScroll, { passive: false })
      window.addEventListener('contextmenu', blockMenu)
    }
    stopPointer.current = stop
  }

  useEffect(() => () => stopPointer.current?.(), [])

  // While dragging with the pointer, nothing on the page gets selected.
  useEffect(() => {
    if (drag?.mode !== 'pointer') return
    const prevent = (e: Event) => e.preventDefault()
    document.addEventListener('selectstart', prevent)
    return () => document.removeEventListener('selectstart', prevent)
  }, [drag?.mode])

  /* ------------------------------- render ------------------------------- */

  // Keyboard moves reorder the cards themselves. Pointer drags keep the held
  // card mounted (hidden): a finger's touchmove events go to the element it
  // first touched, and they stop reaching the page if that element is removed.
  const keyboardDrag = drag?.mode === 'keyboard' ? drag : null
  const pointerDrag = drag?.mode === 'pointer' ? drag : null
  const view = keyboardDrag ? moveCard(cols, keyboardDrag.from, keyboardDrag.to) : cols
  const preview = drag ? moveCard(cols, drag.from, drag.to) : cols
  const help = `${uid}-help`
  const dragged = drag ? cols[drag.from.col]?.cards[drag.from.index] : undefined
  const placeholder = pointerDrag && (
    <motion.li
      key="placeholder"
      aria-hidden
      layout={reduce ? false : 'position'}
      className="list-none rounded-lg border-2 border-dashed border-primary/50 bg-primary/5"
      style={{ height: pointerDrag.height }}
    />
  )

  return (
    <div ref={boardRef} className={cx('@container relative w-full min-w-0', drag?.mode === 'pointer' && 'cursor-grabbing select-none', className)}>
      <p id={help} className={showHint ? 'mb-3 text-xs text-fg-subtle' : 'sr-only'}>
        Arraste os cartões entre as colunas (no celular, toque e segure). Pelo teclado: Espaço pega o cartão, as setas escolhem o lugar, Espaço solta e Esc cancela.
      </p>
      <div
        ref={scrollerRef}
        role="region"
        aria-label={label}
        className={cx('relative flex gap-3 overflow-x-auto overscroll-x-contain pb-3', !drag && 'snap-x snap-mandatory')}
      >
        {view.map((col, ci) => {
          const counted = preview[ci]
          const over = overLimit(counted)
          // Slot of the pointer placeholder, counted among the cards that stay.
          const slot = pointerDrag && pointerDrag.to.col === ci ? pointerDrag.to.index : -1
          let seen = 0
          let placed = false
          const items = col.cards.flatMap((card, i) => {
            const hiddenCard = pointerDrag?.cardId === card.id
            const before = !hiddenCard && !placed && seen === slot
            if (before) placed = true
            if (!hiddenCard) seen++
            const lifted = keyboardDrag?.cardId === card.id
            const li = (
              <motion.li
                key={card.id}
                data-card-id={card.id}
                hidden={hiddenCard}
                layout={reduce || hiddenCard ? false : 'position'}
                transition={{ type: 'spring', bounce: 0.12, duration: 0.32 }}
                className="group relative list-none"
              >
                <div
                  data-card
                  role="button"
                  tabIndex={0}
                  aria-roledescription="cartão"
                  aria-describedby={help}
                  onKeyDown={(e) => onCardKeyDown(e, { col: ci, index: i })}
                  onPointerDown={(e) => onCardPointerDown(e, { col: ci, index: i })}
                  className={cx(
                    'block cursor-grab rounded-lg border bg-surface text-left shadow-xs transition-[border-color,box-shadow] outline-offset-2 select-none focus-visible:outline-2 focus-visible:outline-ring [-webkit-touch-callout:none]',
                    lifted ? 'border-primary shadow-lg ring-2 ring-primary/30' : 'border-border hover:border-border-strong',
                  )}
                >
                  <CardBody card={card} today={todayDate} done={!!col.done} compact={compact} />
                </div>
                {/* Moving without dragging (WCAG 2.5.7): a native list, easy with one tap or a screen reader. */}
                {!drag && (
                  <span className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-md text-fg-subtle opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-muted hover:text-fg pointer-coarse:opacity-100 has-[select:focus-visible]:outline-2 has-[select:focus-visible]:outline-ring">
                    <HugeiconsIcon icon={ArrowLeftRightIcon} className="size-3.5" aria-hidden />
                    <select
                      tabIndex={-1}
                      aria-label={`Mover o cartão "${card.title}" para outra coluna`}
                      value=""
                      onChange={(e) => moveTo({ col: ci, index: i }, Number(e.target.value))}
                      className="absolute inset-0 cursor-pointer appearance-none opacity-0"
                    >
                      <option value="" disabled>
                        Mover para…
                      </option>
                      {cols.map((c, k) => (
                        <option key={c.id} value={k} disabled={k === ci}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </span>
                )}
              </motion.li>
            )
            return before ? [placeholder, li] : [li]
          })
          if (slot >= 0 && !placed) items.push(placeholder)
          const empty = counted.cards.length === 0
          return (
            <section
              key={col.id}
              data-column-index={ci}
              aria-labelledby={`${uid}-col-${ci}`}
              className={cx(
                'flex w-[85%] max-w-72 shrink-0 snap-start flex-col rounded-xl border bg-background-subtle transition-colors @4xl:w-auto @4xl:max-w-none @4xl:min-w-52 @4xl:flex-1',
                over ? 'border-warning/60' : 'border-border',
                drag && drag.to.col === ci && 'border-primary/50',
              )}
            >
              <div className={cx('flex items-center gap-2 px-3 pb-2', compact ? 'pt-2.5' : 'pt-3')}>
                <h3
                  id={`${uid}-col-${ci}`}
                  aria-label={`${col.title}, ${countText(counted.cards.length)}${col.limit !== undefined ? `, limite de ${col.limit}${over ? ', acima do limite' : ''}` : ''}`}
                  className="min-w-0 flex-1 truncate text-sm font-medium text-fg"
                >
                  {col.title}
                </h3>
                <span
                  aria-hidden
                  className={cx('shrink-0 rounded-full px-2 py-0.5 font-mono text-2xs tabular-nums', over ? 'bg-warning/15 text-warning' : 'bg-muted text-fg-muted')}
                >
                  {counted.cards.length}
                  {col.limit !== undefined && `/${col.limit}`}
                </span>
              </div>
              {over && (
                <p aria-hidden className="mx-2 mb-2 flex items-center gap-1.5 rounded-md bg-warning/10 px-2 py-1 text-xs text-warning">
                  <HugeiconsIcon icon={Alert02Icon} aria-hidden className="size-3.5 shrink-0" />
                  Acima do limite de {col.limit}
                </p>
              )}
              <ul data-card-list className={cx('relative flex min-h-24 flex-1 flex-col px-2 pb-2', compact ? 'gap-1.5' : 'gap-2')}>
                {items}
                {empty && (
                  <li className="grid flex-1 list-none place-items-center rounded-lg border border-dashed border-border px-3 py-6 text-center text-xs text-fg-subtle">
                    Nenhum cartão. Arraste um para cá.
                  </li>
                )}
              </ul>
            </section>
          )
        })}
      </div>
      <div aria-live="assertive" aria-atomic="true" className="sr-only">
        {message}
      </div>
      {drag?.mode === 'pointer' && dragged && (
        <div
          ref={ghostRef}
          aria-hidden
          className="pointer-events-none fixed top-0 left-0 z-50 rounded-lg border border-primary/60 bg-surface shadow-xl"
          style={{ width: drag.width }}
        >
          <CardBody card={dragged} today={todayDate} done={!!cols[drag.from.col].done} compact={compact} />
        </div>
      )}
    </div>
  )
}
