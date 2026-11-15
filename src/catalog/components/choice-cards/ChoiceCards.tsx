import { useId, type ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface ChoiceCardOption<V extends string = string> {
  value: V
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  /** Small tag in the corner, e.g. "Recommended". */
  badge?: ReactNode
  /** Disables the option and says why. */
  disabledReason?: string
}

export interface ChoiceCardsProps<V extends string = string> {
  label: string
  options: ChoiceCardOption<V>[]
  value: V
  onValueChange: (value: V) => void
  /** Columns at full width; collapses to one column on narrow containers. */
  columns?: 1 | 2 | 3
  /** Hide the visible legend (it stays the group's accessible name). */
  hideLabel?: boolean
  className?: string
}

const cols = { 1: '', 2: '@md:grid-cols-2', 3: '@md:grid-cols-2 @2xl:grid-cols-3' }

/**
 * Radio group rendered as cards for choices that need a sentence of context
 * (plans, regions, roles). Real radio inputs, so arrow keys, form submission
 * and screen readers behave natively.
 */
export function ChoiceCards<V extends string = string>({ label, options, value, onValueChange, columns = 2, hideLabel, className }: ChoiceCardsProps<V>) {
  const name = useId()
  return (
    <fieldset className={cx('@container', className)}>
      <legend className={cx('mb-2 text-sm font-medium text-fg', hideLabel && 'sr-only')}>{label}</legend>
      <div className={cx('grid grid-cols-1 gap-2.5', cols[columns])}>
        {options.map((o) => {
          const checked = o.value === value
          const disabled = !!o.disabledReason
          return (
            <label
              key={o.value}
              className={cx(
                'relative flex cursor-pointer gap-3 rounded-xl border p-3.5 transition-colors',
                'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
                checked ? 'border-primary bg-primary/6 shadow-[0_0_0_1px_var(--color-primary)]' : 'border-border bg-surface hover:border-border-strong',
                disabled && 'cursor-not-allowed opacity-55 hover:border-border',
              )}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                disabled={disabled}
                onChange={() => onValueChange(o.value)}
                aria-describedby={disabled ? `${name}-${o.value}-why` : undefined}
                className="peer sr-only"
              />
              {o.icon && (
                <span
                  aria-hidden
                  className={cx(
                    'grid size-8 shrink-0 place-items-center rounded-lg [&_svg]:size-4',
                    checked ? 'bg-primary text-primary-fg' : 'bg-muted text-fg-muted',
                  )}
                >
                  {o.icon}
                </span>
              )}
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-center gap-2 pr-6 text-sm font-medium text-fg">
                  {o.title}
                  {o.badge && <span className="rounded-md bg-primary/14 px-1.5 text-2xs leading-5 text-primary-emphasis">{o.badge}</span>}
                </span>
                {o.description && <span className="text-xs text-fg-muted">{o.description}</span>}
                {disabled && (
                  <span id={`${name}-${o.value}-why`} className="text-xs text-fg-subtle">
                    {o.disabledReason}
                  </span>
                )}
              </span>
              {/* Radio indicator */}
              <span
                aria-hidden
                className={cx(
                  'absolute top-3.5 right-3.5 grid size-4 place-items-center rounded-full border',
                  checked ? 'border-primary bg-primary' : 'border-border-strong',
                )}
              >
                {checked && <span className="size-1.5 rounded-full bg-primary-fg" />}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
