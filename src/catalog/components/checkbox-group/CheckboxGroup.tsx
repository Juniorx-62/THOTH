import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, MinusSignIcon, Tick02Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface CheckboxGroupOption {
  value: string
  label: ReactNode
  description?: ReactNode
  disabled?: boolean
}

export interface CheckboxGroupProps {
  /** Question or name of the group, shown as the legend. */
  label: ReactNode
  hideLabel?: boolean
  hint?: ReactNode
  options: CheckboxGroupOption[]
  value: string[]
  onValueChange: (value: string[]) => void
  /** Adds a "Selecionar todos" box that shows a dash while only some are checked. Pass text to rename it. */
  selectAll?: boolean | string
  /** Most options that can be checked at once. The others stay reachable and explain the limit. */
  max?: number
  orientation?: 'vertical' | 'horizontal'
  error?: ReactNode
  required?: boolean
  disabled?: boolean
  /** Form field name: each checked option is sent as name=value. */
  name?: string
  className?: string
}

interface BoxProps {
  id: string
  checked: boolean
  indeterminate?: boolean
  label: ReactNode
  description?: ReactNode
  disabled?: boolean
  /** Visible and focusable, but it cannot be checked now (limit reached). */
  blocked?: boolean
  invalid?: boolean
  controls?: string
  name?: string
  value?: string
  strong?: boolean
  onChange: (checked: boolean) => void
}

/** A native checkbox restyled with the theme tokens. */
function Box({ id, checked, indeterminate = false, label, description, disabled, blocked, invalid, controls, name, value, strong, onChange }: BoxProps) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate
  }, [indeterminate])
  const Icon = indeterminate ? MinusSignIcon : Tick02Icon
  return (
    <div className={cx('flex min-w-0 items-start gap-2.5', (disabled || blocked) && 'opacity-50')}>
      <span className="relative mt-0.5 inline-grid size-4 shrink-0 place-items-center">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          aria-disabled={blocked || undefined}
          aria-invalid={invalid || undefined}
          aria-controls={controls}
          aria-describedby={description ? `${id}-desc` : undefined}
          onChange={(e) => onChange(e.target.checked)}
          className={cx(
            'peer absolute inset-0 m-0 size-4 appearance-none rounded-[5px] border border-border-strong bg-surface transition-colors duration-150',
            'checked:border-primary checked:bg-primary indeterminate:border-primary indeterminate:bg-primary',
            'hover:border-fg-subtle checked:hover:border-primary-hover checked:hover:bg-primary-hover',
            'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring',
            'aria-invalid:border-error disabled:cursor-not-allowed',
            blocked ? 'cursor-not-allowed' : 'cursor-pointer',
          )}
        />
        <HugeiconsIcon icon={Icon}
          aria-hidden
          strokeWidth={3}
          className={cx(
            'pointer-events-none relative size-3 text-primary-fg transition-[opacity,scale] duration-150',
            checked || indeterminate ? 'scale-100 opacity-100' : 'scale-50 opacity-0',
          )}
        />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <label htmlFor={id} className={cx('text-sm leading-5 text-fg', strong ? 'font-semibold' : 'font-medium', disabled || blocked ? 'cursor-not-allowed' : 'cursor-pointer')}>
          {label}
        </label>
        {description && (
          <span id={`${id}-desc`} className="text-xs text-fg-subtle">
            {description}
          </span>
        )}
      </span>
    </div>
  )
}

/**
 * Several independent choices under one question (fieldset + legend). Can add
 * a "select all" box in the mixed state, limit how many are checked, show a
 * description per option and lay out in a column or a row.
 */
export function CheckboxGroup({
  label,
  hideLabel,
  hint,
  options,
  value,
  onValueChange,
  selectAll = false,
  max,
  orientation = 'vertical',
  error,
  required,
  disabled,
  name,
  className,
}: CheckboxGroupProps) {
  const id = useId()
  const [limitHit, setLimitHit] = useState(false)
  const enabled = options.filter((o) => !o.disabled)
  const checkedEnabled = enabled.filter((o) => value.includes(o.value))
  const count = value.length
  const full = max !== undefined && count >= max
  // Checked options that cannot be changed still count toward the limit.
  const locked = value.filter((v) => options.some((o) => o.value === v && o.disabled)).length
  // "Select all" only makes sense when everything fits inside the limit.
  const showAll = !!selectAll && enabled.length > 0 && (max === undefined || max >= enabled.length + locked)
  const all = checkedEnabled.length === enabled.length && enabled.length > 0
  const some = checkedEnabled.length > 0 && !all

  useEffect(() => {
    if (!full) setLimitHit(false)
  }, [full])

  const toggle = (v: string, on: boolean) => {
    if (on && full) {
      setLimitHit(true)
      return
    }
    setLimitHit(false)
    onValueChange(on ? [...value, v] : value.filter((x) => x !== v))
  }

  const toggleAll = (on: boolean) => {
    const enabledValues = enabled.map((o) => o.value)
    const kept = value.filter((v) => !enabledValues.includes(v))
    onValueChange(on && !all ? [...kept, ...enabledValues] : kept)
  }

  const counter = max !== undefined ? `${count} de ${max} ${count === 1 ? 'escolhida' : 'escolhidas'}` : ''
  const ids = [hint && `${id}-hint`, counter && `${id}-count`, error && `${id}-error`].filter(Boolean).join(' ') || undefined

  return (
    <fieldset aria-describedby={ids} disabled={disabled} className={cx('m-0 min-w-0 border-0 p-0', className)}>
      <legend className={cx('p-0 text-sm font-medium text-fg', hint ? 'mb-1' : 'mb-3', hideLabel && 'sr-only')}>
        {label}
        {required && (
          <span className="ml-0.5 text-fg-subtle" aria-hidden>
            *
          </span>
        )}
      </legend>
      {hint && (
        <p id={`${id}-hint`} className="mb-3 text-xs text-fg-subtle">
          {hint}
        </p>
      )}

      {showAll && (
        <div className="mb-3 border-b border-border pb-3">
          <Box
            id={`${id}-all`}
            label={typeof selectAll === 'string' ? selectAll : 'Selecionar todos'}
            strong
            checked={all}
            indeterminate={some}
            disabled={disabled}
            invalid={!!error}
            controls={enabled.map((o) => `${id}-${o.value}`).join(' ')}
            onChange={toggleAll}
          />
        </div>
      )}

      <div className={cx('flex', orientation === 'vertical' ? 'flex-col gap-3' : 'flex-row flex-wrap gap-x-6 gap-y-3', showAll && orientation === 'vertical' && 'pl-6.5')}>
        {options.map((o) => {
          const on = value.includes(o.value)
          return (
            <Box
              key={o.value}
              id={`${id}-${o.value}`}
              name={name}
              value={o.value}
              label={o.label}
              description={o.description}
              checked={on}
              disabled={disabled || o.disabled}
              blocked={full && !on && !o.disabled}
              invalid={!!error}
              onChange={(next) => toggle(o.value, next)}
            />
          )
        })}
      </div>

      {(counter || error) && (
        <div className="mt-3 flex flex-col gap-1">
          {counter && (
            <p id={`${id}-count`} aria-live="polite" className={cx('text-xs tabular-nums', limitHit ? 'text-warning' : 'text-fg-subtle')}>
              {counter}
              {limitHit && `. Desmarque uma opção para escolher outra.`}
            </p>
          )}
          {error && (
            <p id={`${id}-error`} className="flex items-start gap-1.5 text-xs text-error">
              <HugeiconsIcon icon={AlertCircleIcon} className="mt-px size-3.5 shrink-0" aria-hidden />
              {error}
            </p>
          )}
        </div>
      )}
    </fieldset>
  )
}
