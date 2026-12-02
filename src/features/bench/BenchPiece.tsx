import { memo, useEffect, useRef } from 'react'
import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { Delete02Icon, LockIcon, SquareLock01Icon } from '@hugeicons/core-free-icons'
import { getComponent } from '~/catalog/components-catalog'
import { cn } from '~/lib/utils'
import { DEFAULT_W, type Piece } from './bench-model'

const iconBtn =
  'grid size-7 shrink-0 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:size-8'

interface Props {
  piece: Piece
  name: string
  selected: boolean
  /** The piece is the only one selected and the Move tool is active: its live component takes the clicks. */
  live: boolean
  hand: boolean
  onMeasure: (uid: string, height: number) => void
  onToggleLock: (uid: string) => void
  onRemove: (uid: string) => void
  /** Keyboard focus (Tab) landed on the piece: it becomes the selection. */
  onFocusSelect: (uid: string) => void
}

/**
 * One piece in the world. The title strip is the handle (select, drag); while the
 * piece is not the lone selection a transparent shield covers the body, so a
 * first click selects and drags it instead of pressing the live component.
 */
export const BenchPiece = memo(function BenchPiece({ piece, name, selected, live, hand, onMeasure, onToggleLock, onRemove, onFocusSelect }: Props) {
  const def = getComponent(piece.id)
  const frame = useRef<HTMLDivElement>(null)
  const { uid, locked } = piece

  useEffect(() => {
    const el = frame.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const report = () => onMeasure(uid, el.offsetHeight)
    report()
    const ro = new ResizeObserver(report)
    ro.observe(el)
    return () => ro.disconnect()
  }, [uid, onMeasure, piece.hidden])

  if (piece.hidden) return null
  const Preview = def?.Preview
  const grab = hand ? 'cursor-grab' : locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'

  return (
    <div
      ref={frame}
      data-piece={uid}
      role="group"
      tabIndex={0}
      aria-label={`${name}${selected ? ', selecionada' : ''}${locked ? ', travada' : ''}. Setas movem 1 px, com Shift 10 px. Delete remove.`}
      onFocus={(e) => {
        if (e.target === e.currentTarget && e.currentTarget.matches(':focus-visible')) onFocusSelect(uid)
      }}
      style={{ left: piece.x, top: piece.y, width: piece.w ?? DEFAULT_W, height: piece.h }}
      className="pointer-events-auto absolute flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-md focus-visible:outline-2 focus-visible:outline-ring"
    >
      <div className="flex shrink-0 items-center gap-1 border-b border-border bg-muted/50 pr-1 pl-3">
        <div data-hit="move" data-uid={uid} className={cn('min-w-0 flex-1 truncate py-2 text-xs font-medium text-fg select-none', grab)}>
          {name}
        </div>
        <button
          type="button"
          aria-pressed={locked}
          aria-label={locked ? `Destravar ${name}` : `Travar ${name} no lugar`}
          title={locked ? 'Destravar' : 'Travar no lugar'}
          onClick={() => onToggleLock(uid)}
          className={cn(iconBtn, locked && 'text-primary-emphasis')}
        >
          <HugeiconsIcon icon={locked ? SquareLock01Icon : LockIcon} className="size-3.5" aria-hidden />
        </button>
        {def && (
          <Link to="/components/$componentId" params={{ componentId: def.id }} aria-label={`Abrir ${name}`} title="Abrir a página do componente" className={iconBtn}>
            <span aria-hidden className="text-xs">↗</span>
          </Link>
        )}
        <button type="button" aria-label={`Remover ${name} da bancada`} title="Remover da bancada" onClick={() => onRemove(uid)} className={iconBtn}>
          <HugeiconsIcon icon={Delete02Icon} className="size-3.5" aria-hidden />
        </button>
      </div>
      <div data-piece-body className="relative grid min-h-24 flex-1 place-items-center overflow-hidden p-4">
        {Preview && def ? <Preview {...def.defaultProps} /> : <p className="text-xs text-fg-muted">Este componente não está mais no catálogo.</p>}
        {!live && <div data-hit="shield" data-uid={uid} className={cn('absolute inset-0 z-10 select-none', locked && !hand ? 'cursor-default' : 'cursor-grab')} />}
      </div>
    </div>
  )
})
