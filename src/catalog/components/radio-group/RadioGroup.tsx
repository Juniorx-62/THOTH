import { useId, type ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface RadioOption {
  value: string
  label: ReactNode
  description?: ReactNode
  /** Right-aligned detail, used by the card variant (e.g. a price). */
  meta?: ReactNode
  disabled?: boolean
}

export interface RadioGroupProps {
  label: ReactNode
  /** Visually hide the group label (it is still announced). */
  hideLabel?: boolean
  options: RadioOption[]
  value: string
  onValueChange: (value: string) => void
  variant?: 'default' | 'cards'
  orientation?: 'vertical' | 'horizontal'
  disabled?: boolean
  name?: string
  className?: string
}

/** Native radios in a fieldset — arrow-key navigation comes from the browser. */
export function RadioGroup({
  label,
  hideLabel,
  options,
  value,
  onValueChange,
  variant = 'default',
  orientation = 'vertical',
  disabled,
  name,
  className,
}: RadioGroupProps) {
  const autoName = useId()
  const groupName = name ?? autoName
  const cards = variant === 'cards'

  return (
    <fieldset disabled={disabled} className={cx('m-0 min-w-0 border-0 p-0', className)}>
      <legend className={cx('mb-2 text-sm font-medium text-fg', hideLabel && 'sr-only')}>{label}</legend>
      <div
        className={cx(
          'flex gap-2',
          orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap',
          cards && orientation === 'horizontal' && '*:flex-1',
        )}
      >
        {options.map((opt) => {
          const id = `${groupName}-${opt.value}`
          const selected = value === opt.value
          return (
            <label
              key={opt.value}
              htmlFor={id}
              className={cx(
                'group relative flex min-h-6 items-start gap-2.5',
                opt.disabled || disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                cards &&
                  'rounded-lg border border-border bg-surface p-3 transition-colors duration-150 hover:border-border-strong has-[:checked]:border-primary has-[:checked]:bg-primary/6 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
              )}
            >
              <input
                id={id}
                type="radio"
                name={groupName}
                value={opt.value}
                checked={selected}
                disabled={opt.disabled}
                onChange={() => onValueChange(opt.value)}
                aria-describedby={opt.description ? `${id}-desc` : undefined}
                className={cx(
                  'mt-0.5 grid size-4 shrink-0 appearance-none place-items-center rounded-full border border-border-strong bg-surface transition-colors duration-150',
                  "before:size-1.5 before:scale-0 before:rounded-full before:bg-primary-fg before:transition-transform before:duration-150 before:content-['']",
                  'checked:border-primary checked:bg-primary checked:before:scale-100 hover:border-fg-subtle checked:hover:border-primary',
                  cards ? 'focus-visible:outline-none' : 'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring',
                )}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-sm leading-5 font-medium text-fg">{opt.label}</span>
                  {opt.meta && <span className="text-sm text-fg-muted tabular-nums">{opt.meta}</span>}
                </span>
                {opt.description && (
                  <span id={`${id}-desc`} className="text-xs text-fg-subtle">
                    {opt.description}
                  </span>
                )}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
