import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { Add01Icon, Delete02Icon, LockIcon, SquareLock01Icon, ZoomInIcon, ZoomOutIcon } from '@hugeicons/core-free-icons'
import { catalog, getComponent } from '~/catalog'
import { findComponentCategory } from '~/catalog/categories'
import { EmptyState } from '~/components/ui'
import { addToBench, benchStore, clearBench, MAX_ITEMS, MAX_ZOOM, MIN_ZOOM, moveBenchItem, nudgeBenchItem, removeFromBench, setBenchZoom, toggleBenchLock, useBench, type BenchItem } from '~/data/stores/bench'
import { cn } from '~/lib/utils'

const STAGE_W = 1800
const STAGE_H = 1200
const FRAME_W = 340

const iconBtn =
  'grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:size-11 disabled:opacity-40'

/** One piece on the bench: a header to drag (mouse, touch or arrow keys) and the live piece below it. */
function BenchFrame({ item, zoom, onAnnounce }: { item: BenchItem; zoom: number; onAnnounce: (t: string) => void }) {
  const def = getComponent(item.id)
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null)
  if (!def) return null
  const Preview = def.Preview

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (item.locked) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { px: e.clientX, py: e.clientY, x: item.x, y: item.y }
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (d) moveBenchItem(item.uid, d.x + (e.clientX - d.px) / zoom, d.y + (e.clientY - d.py) / zoom)
  }
  const up = () => {
    drag.current = null
  }
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 40 : 8
    const delta: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    const d = delta[e.key]
    if (d && !item.locked) {
      e.preventDefault()
      nudgeBenchItem(item.uid, d[0], d[1])
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      removeFromBench(item.uid)
      onAnnounce(`${def.name} removido da bancada.`)
    }
  }

  return (
    <div
      className={cn('absolute flex flex-col overflow-hidden rounded-xl border bg-surface shadow-md', item.locked ? 'border-primary/50' : 'border-border')}
      style={{ left: item.x, top: item.y, width: FRAME_W }}
    >
      <div className="flex items-center gap-1 border-b border-border bg-muted/50 pr-1 pl-3">
        <div
          role="button"
          tabIndex={0}
          aria-label={`Mover ${def.name}${item.locked ? ' (travado)' : ''}. Use as setas; Shift anda mais rápido; Delete remove.`}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onKeyDown={key}
          className={cn('min-w-0 flex-1 touch-none truncate py-2 text-xs font-medium text-fg select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring', item.locked ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing')}
        >
          {def.name}
        </div>
        <button
          type="button"
          aria-pressed={item.locked}
          aria-label={item.locked ? `Destravar ${def.name}` : `Travar ${def.name} no lugar`}
          onClick={() => toggleBenchLock(item.uid)}
          className={cn(iconBtn, item.locked && 'text-primary-emphasis')}
        >
          <HugeiconsIcon icon={item.locked ? SquareLock01Icon : LockIcon} className="size-3.5" aria-hidden />
        </button>
        <Link to="/components/$componentId" params={{ componentId: def.id }} aria-label={`Abrir ${def.name}`} className={iconBtn}>
          <span aria-hidden className="text-xs">↗</span>
        </Link>
        <button
          type="button"
          aria-label={`Remover ${def.name} da bancada`}
          onClick={() => {
            removeFromBench(item.uid)
            onAnnounce(`${def.name} removido da bancada.`)
          }}
          className={iconBtn}
        >
          <HugeiconsIcon icon={Delete02Icon} className="size-3.5" aria-hidden />
        </button>
      </div>
      <div className="grid min-h-24 place-items-center p-4">
        <Preview {...def.defaultProps} />
      </div>
    </div>
  )
}

/** Search box that lists catalog components and puts the chosen one on the bench. */
function Picker({ onPick, onClose }: { onPick: (id: string) => void; onClose: () => void }) {
  const [q, setQ] = useState('')
  const list = useMemo(() => {
    const term = q.trim().toLowerCase()
    return catalog.components
      .filter((c) => !term || c.name.toLowerCase().includes(term) || c.id.includes(term) || c.tags.some((t) => t.toLowerCase().includes(term)))
      .slice(0, 40)
  }, [q])
  return (
    <div
      role="dialog"
      aria-label="Adicionar peça à bancada"
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      className="absolute top-full left-0 z-30 mt-2 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2 rounded-xl border border-border-strong bg-surface p-2 shadow-lg"
    >
      <input
        autoFocus
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Buscar componente"
        placeholder="Buscar componente…"
        className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-fg outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
      />
      <ul className="max-h-72 overflow-y-auto">
        {list.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => onPick(c.id)}
              className="flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-sm text-fg hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11"
            >
              <span className="truncate">{c.name}</span>
              <span className="shrink-0 text-xs text-fg-subtle">{findComponentCategory(c.category)?.name}</span>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="px-2.5 py-3 text-sm text-fg-muted">Nenhum componente com esse nome.</li>}
      </ul>
    </div>
  )
}

export function Bench() {
  const { data, status } = useBench()
  const [adding, setAdding] = useState(false)
  const [note, setNote] = useState('')
  const zoom = data.zoom
  const full = data.items.length >= MAX_ITEMS

  const pick = (id: string) => {
    const ok = addToBench(id)
    const name = getComponent(id)?.name ?? id
    setNote(ok ? `${name} adicionado à bancada.` : `A bancada aceita até ${MAX_ITEMS} peças.`)
    setAdding(false)
  }

  const toolBtn =
    'inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-sm font-medium text-fg-muted hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40 pointer-coarse:h-11'
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <button type="button" className={toolBtn} aria-expanded={adding} disabled={full} onClick={() => setAdding((v) => !v)}>
            <HugeiconsIcon icon={Add01Icon} className="size-4" aria-hidden />
            Adicionar peça
          </button>
          {adding && <Picker onPick={pick} onClose={() => setAdding(false)} />}
        </div>
        <div className="inline-flex items-center gap-1" role="group" aria-label="Zoom">
          <button type="button" className={cn(toolBtn, 'px-2')} aria-label="Diminuir o zoom" disabled={zoom <= MIN_ZOOM} onClick={() => setBenchZoom(zoom - 0.1)}>
            <HugeiconsIcon icon={ZoomOutIcon} className="size-4" aria-hidden />
          </button>
          <button type="button" className={cn(toolBtn, 'min-w-16 justify-center tabular-nums')} aria-label="Voltar o zoom para 100%" onClick={() => setBenchZoom(1)}>
            {Math.round(zoom * 100)}%
          </button>
          <button type="button" className={cn(toolBtn, 'px-2')} aria-label="Aumentar o zoom" disabled={zoom >= MAX_ZOOM} onClick={() => setBenchZoom(zoom + 0.1)}>
            <HugeiconsIcon icon={ZoomInIcon} className="size-4" aria-hidden />
          </button>
        </div>
        <button
          type="button"
          className={cn(toolBtn, 'ml-auto')}
          disabled={data.items.length === 0}
          onClick={() => {
            clearBench()
            setNote('Bancada limpa.')
          }}
        >
          Limpar bancada
        </button>
      </div>

      {status === 'ready' && data.items.length === 0 ? (
        <EmptyState
          variant="dashed"
          title="A bancada está vazia"
          description="Junte peças vivas no mesmo lugar para ver como ficam lado a lado. Use “Adicionar peça” aqui, ou “Adicionar à bancada” na página de qualquer componente."
          actions={
            <button
              type="button"
              onClick={() => {
                for (const id of ['button', 'text-field', 'switch']) addToBench(id)
                setNote('Três peças de exemplo foram para a bancada.')
              }}
              className="inline-flex h-10 items-center rounded-lg border border-border bg-surface px-4 text-sm font-medium text-fg hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:h-11"
            >
              Começar com três peças de exemplo
            </button>
          }
        />
      ) : (
        <div
          role="region"
          aria-label="Bancada de peças"
          tabIndex={0}
          className="relative h-[min(72vh,720px)] overflow-auto rounded-xl border border-border bg-muted/30 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <div style={{ width: STAGE_W * zoom, height: STAGE_H * zoom }}>
            <div className="relative origin-top-left" style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${zoom})` }}>
              {data.items.map((item) => (
                <BenchFrame key={item.uid} item={item} zoom={zoom} onAnnounce={setNote} />
              ))}
            </div>
          </div>
        </div>
      )}
      <p aria-live="polite" className="min-h-5 text-xs text-fg-subtle">
        {note || `${data.items.length} ${data.items.length === 1 ? 'peça' : 'peças'} na bancada (máximo ${MAX_ITEMS}). Arraste pelo título ou use as setas.`}
      </p>
    </div>
  )
}

export { benchStore }
