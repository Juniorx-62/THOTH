import { useId, useRef, useState, type ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface DialAction {
  id: string
  label: string
  icon?: ReactNode
}

export interface SpeedDialProps {
  actions: DialAction[]
  onAction: (id: string) => void
  /** Accessible name of the main button, e.g. "Criar". */
  label?: string
  /** Where the actions open from the main button. */
  direction?: 'up' | 'left'
  disabled?: boolean
  className?: string
}

/**
 * A floating "create" button that opens a short list of actions. The main button is a disclosure
 * (aria-expanded); the actions are plain buttons with visible labels, reached by Tab in order.
 * Esc closes and returns focus to the main button; choosing an action closes too. Reduced motion skips
 * the unfolding.
 */
export function SpeedDial({ actions, onAction, label = 'Criar', direction = 'up', disabled = false, className }: SpeedDialProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const main = useRef<HTMLButtonElement>(null)
  const close = () => {
    setOpen(false)
    main.current?.focus()
  }
  return (
    <div
      className={cx('relative inline-flex items-center gap-2', direction === 'up' ? 'flex-col-reverse' : 'flex-row-reverse', className)}
      onKeyDown={(e) => open && e.key === 'Escape' && close()}
    >
      <button
        ref={main}
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-actions`}
        aria-label={label}
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className="grid size-14 place-items-center rounded-full bg-primary text-primary-fg shadow-lg hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
      >
        <svg viewBox="0 0 24 24" className={cx('size-6 transition-transform duration-200 motion-reduce:transition-none', open && 'rotate-45')} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
      <ul id={`${id}-actions`} inert={!open} className={cx('flex gap-2', direction === 'up' ? 'flex-col-reverse items-end' : 'flex-row-reverse items-center', !open && 'pointer-events-none invisible')}>
        {actions.map((a, i) => (
          <li
            key={a.id}
            className={cx('transition-[opacity,translate] duration-200 motion-reduce:transition-none', open ? 'translate-y-0 opacity-100' : direction === 'up' ? 'translate-y-2 opacity-0' : 'translate-x-2 opacity-0')}
            style={{ transitionDelay: open ? `${i * 30}ms` : '0ms' }}
          >
            <button
              type="button"
              onClick={() => {
                onAction(a.id)
                close()
              }}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-medium text-fg shadow-md hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:h-11"
            >
              {a.icon && <span aria-hidden>{a.icon}</span>}
              {a.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
