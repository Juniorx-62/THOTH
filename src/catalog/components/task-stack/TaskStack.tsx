import { useId } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface StackTask {
  id: string
  label: string
  done: boolean
}

export interface TaskStackProps {
  title: string
  tasks: StackTask[]
  onToggle: (id: string) => void
  expanded: boolean
  onExpandedChange: (expanded: boolean) => void
  className?: string
}

/**
 * Tasks as a stack of cards: closed, you see the next task on top with the others peeking out behind it;
 * open, they unfold into a checklist. The header is a disclosure button (aria-expanded) and always says how many are
 * left. The hidden list is inert, so closed tasks cannot be reached by Tab. Reduced motion skips the sliding.
 */
export function TaskStack({ title, tasks, onToggle, expanded, onExpandedChange, className }: TaskStackProps) {
  const id = useId()
  const left = tasks.filter((t) => !t.done)
  const next = left[0]
  const behind = Math.min(2, Math.max(0, left.length - 1))
  return (
    <section aria-label={title} className={cx('w-full', className)}>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={`${id}-list`}
        onClick={() => onExpandedChange(!expanded)}
        className="mb-3 flex w-full items-center justify-between gap-3 rounded-lg px-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11"
      >
        <span className="text-sm font-semibold text-fg">{title}</span>
        <span className="text-xs text-fg-muted">
          {left.length === 0 ? 'Tudo feito' : `${left.length} ${left.length === 1 ? 'restante' : 'restantes'}`} · {expanded ? 'Recolher' : 'Abrir'}
        </span>
      </button>

      {!expanded && (
        <div className="relative" style={{ paddingBottom: behind * 8 }}>
          {Array.from({ length: behind }, (_, i) => (
            <span
              key={i}
              aria-hidden
              className="absolute inset-x-0 top-0 h-full rounded-xl border border-border bg-surface transition-transform motion-reduce:transition-none"
              style={{ transform: `translateY(${(i + 1) * 8}px) scale(${1 - (i + 1) * 0.04})`, zIndex: -(i + 1), opacity: 1 - (i + 1) * 0.25 }}
            />
          ))}
          <div className="relative z-0 flex items-center gap-3 rounded-xl border border-border bg-surface p-3.5 shadow-sm">
            {next ? (
              <>
                <input type="checkbox" checked={false} onChange={() => onToggle(next.id)} aria-label={`Concluir: ${next.label}`} className="size-4 shrink-0 accent-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" />
                <span title={next.label} className="min-w-0 line-clamp-2 text-sm text-fg [overflow-wrap:anywhere]">{next.label}</span>
              </>
            ) : (
              <span className="text-sm text-fg-muted">Nenhuma tarefa pendente.</span>
            )}
          </div>
        </div>
      )}

      <div id={`${id}-list`} role="region" aria-label={`Tarefas de ${title}`} className={cx('grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none', expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="overflow-hidden" inert={!expanded}>
          <ul className="flex flex-col gap-1.5">
            {tasks.map((t) => (
              <li key={t.id}>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-surface p-3 pointer-coarse:min-h-11">
                  <input type="checkbox" checked={t.done} onChange={() => onToggle(t.id)} className="peer size-4 shrink-0 accent-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" />
                  <span className="min-w-0 text-sm text-fg peer-checked:text-fg-subtle peer-checked:line-through">{t.label}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
