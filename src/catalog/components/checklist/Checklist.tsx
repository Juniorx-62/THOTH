import { useId } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface ChecklistItem {
  id: string
  label: string
  done: boolean
  /** Small text under the label. */
  note?: string
}

export interface ChecklistProps {
  items: ChecklistItem[]
  onToggle: (id: string) => void
  /** Title of the list; also its accessible name. */
  title: string
  /** Show the bar and the "2 de 5" count. */
  showProgress?: boolean
  /** Move finished items to the end of the list. */
  doneLast?: boolean
  disabled?: boolean
  className?: string
}

/**
 * Task list with progress. Each row is a real checkbox with a label, so the browser gives
 * Space to toggle, the screen reader says "marcada" and the whole row is a big click target.
 * The count is a polite live region: ticking an item announces the new progress.
 */
export function Checklist({ items, onToggle, title, showProgress = true, doneLast = false, disabled = false, className }: ChecklistProps) {
  const id = useId()
  const done = items.filter((i) => i.done).length
  const shown = doneLast ? [...items.filter((i) => !i.done), ...items.filter((i) => i.done)] : items
  return (
    <section aria-labelledby={`${id}-t`} className={cx('flex w-full flex-col gap-3', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 id={`${id}-t`} className="text-sm font-semibold text-fg">
          {title}
        </h3>
        {showProgress && (
          <p aria-live="polite" className="text-xs tabular-nums text-fg-muted">
            {done} de {items.length}
          </p>
        )}
      </div>
      {showProgress && (
        <div
          role="progressbar"
          aria-label={`Progresso de ${title}`}
          aria-valuemin={0}
          aria-valuemax={items.length}
          aria-valuenow={done}
          aria-valuetext={`${done} de ${items.length} concluídas`}
          className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full w-full origin-left rounded-full bg-primary transition-transform duration-300 motion-reduce:transition-none"
            style={{ transform: `scaleX(${items.length ? done / items.length : 0})` }}
          />
        </div>
      )}
      <ul className="flex flex-col">
        {shown.map((item) => (
          <li key={item.id} className="border-b border-border last:border-b-0">
            <label className={cx('flex cursor-pointer items-start gap-3 py-2.5 pointer-coarse:py-3.5', disabled && 'cursor-not-allowed opacity-50')}>
              <input
                type="checkbox"
                checked={item.done}
                disabled={disabled}
                onChange={() => onToggle(item.id)}
                className="peer mt-0.5 size-4 shrink-0 accent-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              />
              <span className="flex min-w-0 flex-col">
                <span className={cx('text-sm text-fg peer-checked:text-fg-subtle peer-checked:line-through')}>{item.label}</span>
                {item.note && <span className="text-xs text-fg-subtle">{item.note}</span>}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}
