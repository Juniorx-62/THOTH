import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Copy01Icon,
  Delete02Icon,
  DragDropVerticalIcon,
  LayerBringForwardIcon,
  LayerBringToFrontIcon,
  LayerSendBackwardIcon,
  LayerSendToBackIcon,
  LockIcon,
  SquareLock01Icon,
  ViewIcon,
  ViewOffIcon,
} from '@hugeicons/core-free-icons'
import { Kbd } from '~/components/ui'
import { cn } from '~/lib/utils'
import { AlignIcon } from './bench-icons'
import type { AlignMode, OrderMove, Rect } from './bench-model'

const iconBtn =
  'grid size-8 shrink-0 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40 pointer-coarse:size-10'

// ---- layers -----------------------------------------------------------------

export interface LayerRow {
  uid: string
  name: string
  /** Name of the catalog component, shown when the piece was renamed. */
  kind: string
  locked: boolean
  hidden: boolean
}

interface LayersProps {
  /** Top of the stack first. */
  rows: LayerRow[]
  selected: ReadonlySet<string>
  onSelect: (uid: string, additive: boolean) => void
  onRename: (uid: string, name: string) => void
  onToggleLock: (uid: string) => void
  onToggleHidden: (uid: string) => void
  /** Moves a layer to a place in the list (0 = top of the stack). */
  onReorder: (uid: string, displayIndex: number) => void
  onRemove: (uid: string) => void
}

/** The list of pieces, top of the stack first: select, rename (double click or F2), lock, hide and reorder (drag the grip, or its arrow keys). */
export function LayersPanel({ rows, selected, onSelect, onRename, onToggleLock, onToggleHidden, onReorder, onRemove }: LayersProps) {
  const list = useRef<HTMLUListElement>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [drag, setDrag] = useState<{ uid: string; from: number; over: number } | null>(null)

  const startEdit = (row: LayerRow) => {
    setDraft(row.name)
    setEditing(row.uid)
  }
  /** `refocus` (Enter or Escape) puts the keyboard back on the row's name; a blur leaves focus where it went. */
  const finishEdit = (save: boolean, refocus = false) => {
    const uid = editing
    if (uid && save) onRename(uid, draft)
    setEditing(null)
    if (uid && refocus) requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(`[data-name-for="${CSS.escape(uid)}"]`)?.focus())
  }

  const indexAt = (clientY: number) => {
    const els = list.current?.querySelectorAll<HTMLElement>('[data-row]') ?? []
    for (let i = 0; i < els.length; i++) {
      const r = els[i]!.getBoundingClientRect()
      if (clientY < r.top + r.height / 2) return i
    }
    return Math.max(0, els.length - 1)
  }
  const gripDown = (e: PointerEvent<HTMLButtonElement>, uid: string, from: number) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ uid, from, over: from })
  }
  const gripMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (drag) setDrag({ ...drag, over: indexAt(e.clientY) })
  }
  const gripUp = () => {
    if (drag && drag.over !== drag.from) onReorder(drag.uid, drag.over)
    setDrag(null)
  }
  const gripKey = (e: KeyboardEvent<HTMLButtonElement>, uid: string, index: number) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
    e.preventDefault()
    const to = index + (e.key === 'ArrowUp' ? -1 : 1)
    if (to >= 0 && to < rows.length) onReorder(uid, to)
  }

  if (rows.length === 0) return <p className="p-4 text-sm text-fg-muted">Nenhuma peça na bancada ainda. Use “Adicionar peça” na barra de baixo.</p>

  return (
    <ul ref={list} className="flex flex-col gap-0.5 p-2" aria-label="Peças, da mais alta para a mais baixa">
      {rows.map((row, index) => {
        const isSel = selected.has(row.uid)
        const dragging = drag?.uid === row.uid
        const marker = drag && drag.over === index && drag.from !== index ? (drag.over < drag.from ? 'top' : 'bottom') : null
        return (
          <li key={row.uid} data-row className="relative">
            <div
              className={cn(
                'flex min-h-9 items-center gap-0.5 rounded-lg pr-1 pointer-coarse:min-h-11',
                isSel ? 'bg-accent/15 text-fg' : 'text-fg-muted hover:bg-muted',
                dragging && 'opacity-50',
                row.hidden && 'opacity-60',
              )}
            >
              <button
                type="button"
                aria-label={`Reordenar ${row.name}. Arraste ou use as setas para cima e para baixo.`}
                title="Arraste para mudar a ordem"
                onPointerDown={(e) => gripDown(e, row.uid, index)}
                onPointerMove={gripMove}
                onPointerUp={gripUp}
                onPointerCancel={() => setDrag(null)}
                onKeyDown={(e) => gripKey(e, row.uid, index)}
                className="grid size-7 shrink-0 cursor-grab touch-none place-items-center rounded-md text-fg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-ring active:cursor-grabbing pointer-coarse:size-10"
              >
                <HugeiconsIcon icon={DragDropVerticalIcon} className="size-3.5" aria-hidden />
              </button>
              {editing === row.uid ? (
                <input
                  autoFocus
                  aria-label={`Novo nome para ${row.name}`}
                  value={draft}
                  maxLength={60}
                  onChange={(e) => setDraft(e.target.value)}
                  onFocus={(e) => e.currentTarget.select()}
                  onBlur={() => finishEdit(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') finishEdit(true, true)
                    else if (e.key === 'Escape') {
                      e.preventDefault()
                      finishEdit(false, true)
                    }
                  }}
                  className="h-7 min-w-0 flex-1 rounded-md border border-primary bg-surface px-2 text-sm text-fg outline-none"
                />
              ) : (
                <button
                  type="button"
                  data-name-for={row.uid}
                  aria-current={isSel ? 'true' : undefined}
                  title="Clique para selecionar. Duplo clique ou F2 renomeia."
                  onClick={(e) => onSelect(row.uid, e.shiftKey || e.ctrlKey || e.metaKey)}
                  onDoubleClick={() => startEdit(row)}
                  onKeyDown={(e) => {
                    if (e.key === 'F2') {
                      e.preventDefault()
                      startEdit(row)
                    } else if (e.key === 'Delete') {
                      e.preventDefault()
                      onRemove(row.uid)
                    }
                  }}
                  className="flex min-w-0 flex-1 flex-col rounded-md px-1.5 py-1 text-left text-sm focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <span className="truncate">{row.name}</span>
                  {row.kind !== row.name && <span className="truncate text-3xs text-fg-subtle">{row.kind}</span>}
                </button>
              )}
              <button
                type="button"
                aria-pressed={row.hidden}
                aria-label={row.hidden ? `Mostrar ${row.name}` : `Esconder ${row.name}`}
                title={row.hidden ? 'Mostrar' : 'Esconder'}
                onClick={() => onToggleHidden(row.uid)}
                className={iconBtn}
              >
                <HugeiconsIcon icon={row.hidden ? ViewOffIcon : ViewIcon} className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                aria-pressed={row.locked}
                aria-label={row.locked ? `Destravar ${row.name}` : `Travar ${row.name}`}
                title={row.locked ? 'Destravar' : 'Travar no lugar'}
                onClick={() => onToggleLock(row.uid)}
                className={cn(iconBtn, row.locked && 'text-primary-emphasis')}
              >
                <HugeiconsIcon icon={row.locked ? SquareLock01Icon : LockIcon} className="size-4" aria-hidden />
              </button>
            </div>
            {marker && <span aria-hidden className={cn('pointer-events-none absolute inset-x-1 h-0.5 rounded-full bg-accent', marker === 'top' ? '-top-px' : '-bottom-px')} />}
          </li>
        )
      })}
    </ul>
  )
}

// ---- properties -------------------------------------------------------------

function NumberField({ label, value, onCommit, disabled }: { label: string; value: number; onCommit: (n: number) => void; disabled?: boolean }) {
  const [draft, setDraft] = useState<string | null>(null)
  const commit = () => {
    if (draft === null) return
    const n = Number(draft.trim().replace(',', '.'))
    setDraft(null)
    if (Number.isFinite(n) && draft.trim() !== '') onCommit(n)
  }
  return (
    <label className="flex min-w-0 flex-col gap-1 text-xs text-fg-subtle">
      {label}
      <input
        inputMode="numeric"
        value={draft ?? String(Math.round(value))}
        disabled={disabled}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit()
          else if (e.key === 'Escape') {
            if (draft !== null) e.preventDefault()
            setDraft(null)
          } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault()
            onCommit(Math.round(value) + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1))
            setDraft(null)
          }
        }}
        className="h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-sm text-fg tabular-nums outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 disabled:opacity-50 pointer-coarse:h-11"
      />
    </label>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2 border-b border-border p-3 last:border-b-0">
      <h3 className="text-xs font-medium text-fg-muted">{title}</h3>
      {children}
    </section>
  )
}

interface PropertiesProps {
  count: number
  /** Details of the lone selected piece (null with none or several). */
  single: { name: string; kind: string; componentId: string; locked: boolean; hidden: boolean; customSize: boolean } | null
  /** Bounds of everything selected. */
  bounds: Rect | null
  anyLocked: boolean
  onBounds: (patch: Partial<Rect>) => void
  onRename: (name: string) => void
  onAlign: (mode: AlignMode) => void
  onOrder: (move: OrderMove) => void
  onDuplicate: () => void
  onRemove: () => void
  onToggleLock: () => void
  onToggleHidden: () => void
  onResetSize: () => void
}

const ALIGN: Array<{ mode: AlignMode; label: string }> = [
  { mode: 'left', label: 'Alinhar à esquerda' },
  { mode: 'hcenter', label: 'Centralizar na horizontal' },
  { mode: 'right', label: 'Alinhar à direita' },
  { mode: 'top', label: 'Alinhar ao topo' },
  { mode: 'vmiddle', label: 'Centralizar na vertical' },
  { mode: 'bottom', label: 'Alinhar à base' },
]

const ORDER: Array<{ move: OrderMove; label: string; icon: typeof LayerBringToFrontIcon }> = [
  { move: 'front', label: 'Trazer para frente', icon: LayerBringToFrontIcon },
  { move: 'forward', label: 'Avançar uma camada', icon: LayerBringForwardIcon },
  { move: 'backward', label: 'Recuar uma camada', icon: LayerSendBackwardIcon },
  { move: 'back', label: 'Enviar para trás', icon: LayerSendToBackIcon },
]

const HINTS: Array<[string, string]> = [
  ['V', 'Mover e selecionar'],
  ['H', 'Mão: arrastar a vista'],
  ['space', 'Segure e arraste para mover a vista'],
  ['shift+1', 'Ajustar tudo na tela'],
  ['shift+0', 'Zoom em 100%'],
  ['mod+=', 'Aumentar o zoom'],
  ['mod+-', 'Diminuir o zoom'],
  ['mod+d', 'Duplicar a seleção'],
  ['Delete', 'Excluir a seleção'],
  ['Esc', 'Limpar a seleção'],
]

/** Position, size, alignment, stacking order and actions for what is selected. */
export function PropertiesPanel(p: PropertiesProps) {
  const [renaming, setRenaming] = useState<string | null>(null)
  if (p.count === 0 || !p.bounds) {
    return (
      <div className="flex flex-col gap-3 p-3">
        <p className="text-sm text-fg-muted">Selecione uma peça para ver e ajustar posição, tamanho e ordem.</p>
        <p className="text-xs font-medium text-fg-muted">Atalhos</p>
        <ul className="flex flex-col gap-1.5">
          {HINTS.map(([keys, text]) => (
            <li key={keys} className="flex items-center justify-between gap-3 text-xs text-fg-muted">
              <span>{text}</span>
              <Kbd keys={keys} />
            </li>
          ))}
        </ul>
        <p className="text-xs text-fg-subtle">Ctrl + roda ou pinça no trackpad ou na tela dá zoom no ponto do cursor. A roda sozinha desloca a vista. Arraste uma ponta da peça para mudar o tamanho.</p>
      </div>
    )
  }
  const b = p.bounds
  const single = p.single
  const many = p.count > 1
  const fieldsOff = p.anyLocked
  const btn = 'inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-sm font-medium text-fg-muted hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40 pointer-coarse:h-11'

  return (
    <div className="flex flex-col">
      <Group title={many ? `${p.count} peças selecionadas` : 'Peça'}>
        {single ? (
          <label className="flex flex-col gap-1 text-xs text-fg-subtle">
            Nome
            <input
              value={renaming ?? single.name}
              placeholder={single.kind}
              maxLength={60}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => setRenaming(e.target.value)}
              onBlur={() => {
                if (renaming !== null) p.onRename(renaming)
                setRenaming(null)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur()
                else if (e.key === 'Escape') {
                  e.preventDefault()
                  setRenaming(null)
                }
              }}
              className="h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-sm text-fg outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 pointer-coarse:h-11"
            />
            {single.name !== single.kind && <span className="text-3xs text-fg-subtle">Componente: {single.kind}</span>}
          </label>
        ) : (
          <p className="text-xs text-fg-subtle">Os valores abaixo são da área que envolve todas.</p>
        )}
      </Group>

      <Group title="Posição e tamanho">
        <div className="grid grid-cols-2 gap-2">
          <NumberField label="X" value={b.x} disabled={fieldsOff} onCommit={(n) => p.onBounds({ x: n })} />
          <NumberField label="Y" value={b.y} disabled={fieldsOff} onCommit={(n) => p.onBounds({ y: n })} />
          <NumberField label="Largura" value={b.w} disabled={fieldsOff || many} onCommit={(n) => p.onBounds({ w: n })} />
          <NumberField label="Altura" value={b.h} disabled={fieldsOff || many} onCommit={(n) => p.onBounds({ h: n })} />
        </div>
        {fieldsOff && <p className="text-xs text-fg-subtle">{many ? 'Há peças travadas na seleção.' : 'Esta peça está travada.'} Destrave para mudar.</p>}
        {single && (
          <button type="button" className={btn} disabled={single.locked || !single.customSize} onClick={p.onResetSize}>
            Voltar ao tamanho original
          </button>
        )}
      </Group>

      {many && (
        <Group title="Alinhar">
          <div className="flex flex-wrap gap-1" role="group" aria-label="Alinhar as peças selecionadas">
            {ALIGN.map((a) => (
              <button key={a.mode} type="button" aria-label={a.label} title={a.label} className={iconBtn} onClick={() => p.onAlign(a.mode)}>
                <AlignIcon mode={a.mode} className="size-4" />
              </button>
            ))}
          </div>
        </Group>
      )}

      <Group title="Ordem de empilhamento">
        <div className="flex flex-wrap gap-1" role="group" aria-label="Ordem de empilhamento">
          {ORDER.map((o) => (
            <button key={o.move} type="button" aria-label={o.label} title={o.label} className={iconBtn} onClick={() => p.onOrder(o.move)}>
              <HugeiconsIcon icon={o.icon} className="size-4" aria-hidden />
            </button>
          ))}
        </div>
      </Group>

      <Group title="Ações">
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={btn} onClick={p.onDuplicate}>
            <HugeiconsIcon icon={Copy01Icon} className="size-4" aria-hidden />
            Duplicar
          </button>
          <button type="button" className={btn} onClick={p.onRemove}>
            <HugeiconsIcon icon={Delete02Icon} className="size-4" aria-hidden />
            Excluir
          </button>
          <button type="button" className={btn} aria-pressed={p.anyLocked} onClick={p.onToggleLock}>
            <HugeiconsIcon icon={p.anyLocked ? SquareLock01Icon : LockIcon} className="size-4" aria-hidden />
            {p.anyLocked ? 'Destravar' : 'Travar'}
          </button>
          <button type="button" className={btn} onClick={p.onToggleHidden}>
            <HugeiconsIcon icon={single?.hidden ? ViewIcon : ViewOffIcon} className="size-4" aria-hidden />
            {single?.hidden ? 'Mostrar' : 'Esconder'}
          </button>
        </div>
        {single && (
          <Link to="/components/$componentId" params={{ componentId: single.componentId }} className="text-sm text-primary-emphasis hover:underline">
            Abrir a página de {single.kind}
          </Link>
        )}
      </Group>
    </div>
  )
}
