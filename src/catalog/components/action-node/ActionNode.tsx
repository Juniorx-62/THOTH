import { useId, type ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type NodeStatus = 'idle' | 'running' | 'done' | 'error'

export interface ActionNodeProps {
  title: string
  description?: string
  status: NodeStatus
  /** The node is the one being edited. */
  selected?: boolean
  onSelect?: () => void
  /** When given, the node shows an on/off switch. */
  enabled?: boolean
  onEnabledChange?: (enabled: boolean) => void
  icon?: ReactNode
  /** Draws a small connector at the top and/or bottom, to chain nodes. */
  connectors?: { top?: boolean; bottom?: boolean }
  className?: string
}

const statusInfo: Record<NodeStatus, { label: string; dot: string; text: string }> = {
  idle: { label: 'Aguardando', dot: 'bg-border-strong', text: 'text-fg-subtle' },
  running: { label: 'Em andamento', dot: 'bg-info animate-pulse motion-reduce:animate-none', text: 'text-info' },
  done: { label: 'Concluído', dot: 'bg-success', text: 'text-success' },
  error: { label: 'Falhou', dot: 'bg-error', text: 'text-error' },
}

/**
 * A step in an automation flow: icon, title, short description, a status in words (never colour alone),
 * an optional on/off switch and small connectors to chain nodes. The card is one button that selects it
 * (aria-pressed); the switch sits beside it, not inside it, so the two never nest.
 */
export function ActionNode({ title, description, status, selected = false, onSelect, enabled, onEnabledChange, icon, connectors, className }: ActionNodeProps) {
  const id = useId()
  const s = statusInfo[status]
  const off = enabled === false
  return (
    <div className={cx('relative w-full', className)}>
      {connectors?.top && <span aria-hidden className="absolute -top-3 left-1/2 h-3 w-px bg-border-strong" />}
      <div className={cx('flex items-stretch rounded-xl border bg-surface transition-colors', selected ? 'border-primary ring-2 ring-primary/30' : 'border-border', off && 'opacity-60')}>
        <button
          type="button"
          aria-pressed={selected}
          aria-describedby={`${id}-s`}
          onClick={onSelect}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-l-xl p-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11"
        >
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-fg">
            {icon ?? (
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 3L5 13h6l-1 8 8-10h-6z" />
              </svg>
            )}
          </span>
          <span className="min-w-0">
            <span title={title} className="block line-clamp-2 text-sm font-medium text-fg [overflow-wrap:anywhere]">{title}</span>
            {description && <span title={description} className="block line-clamp-2 text-xs text-fg-muted [overflow-wrap:anywhere]">{description}</span>}
            <span id={`${id}-s`} className={cx('mt-0.5 flex items-center gap-1.5 text-xs font-medium', s.text)}>
              <span aria-hidden className={cx('size-1.5 rounded-full', s.dot)} />
              {off ? 'Desligado' : s.label}
            </span>
          </span>
        </button>
        {onEnabledChange && enabled !== undefined && (
          <div className="flex items-center border-l border-border px-3">
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              aria-label={`${enabled ? 'Desligar' : 'Ligar'}: ${title}`}
              onClick={() => onEnabledChange(!enabled)}
              className={cx('relative h-5 w-9 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none pointer-coarse:scale-125', enabled ? 'bg-primary' : 'bg-border-strong')}
            >
              <span aria-hidden className={cx('absolute top-0.5 left-0.5 size-4 rounded-full bg-primary-fg transition-transform motion-reduce:transition-none', enabled && 'translate-x-4')} />
            </button>
          </div>
        )}
      </div>
      {connectors?.bottom && <span aria-hidden className="absolute -bottom-3 left-1/2 h-3 w-px bg-border-strong" />}
    </div>
  )
}
