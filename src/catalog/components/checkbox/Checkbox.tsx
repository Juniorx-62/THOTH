import { useEffect, useId, useRef, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { MinusSignIcon, Tick02Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface CheckboxProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  /** Shows a dash; announced as "mixed" to assistive tech. */
  indeterminate?: boolean
  label?: ReactNode
  description?: ReactNode
  size?: 'sm' | 'md'
  disabled?: boolean
  invalid?: boolean
  className?: string
  'aria-label'?: string
}

/** A native checkbox, visually restyled — keeps form and a11y semantics. */
export function Checkbox({
  checked,
  onCheckedChange,
  indeterminate = false,
  label,
  description,
  size = 'md',
  disabled,
  invalid,
  className,
  'aria-label': ariaLabel,
}: CheckboxProps) {
  const id = useId()
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate
  }, [indeterminate])

  const box = size === 'sm' ? 'size-3.5 rounded-[4px]' : 'size-4 rounded-[5px]'
  const on = checked || indeterminate
  const Icon = indeterminate ? MinusSignIcon : Tick02Icon

  return (
    <div className={cx('flex items-start gap-2.5', className)}>
      <span className={cx('relative mt-0.5 inline-grid shrink-0 place-items-center', box)}>
        <input
          ref={ref}
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          aria-label={label ? undefined : ariaLabel}
          aria-invalid={invalid || undefined}
          aria-describedby={description ? `${id}-desc` : undefined}
          onChange={(e) => onCheckedChange(e.target.checked)}
          className={cx(
            'peer absolute inset-0 m-0 appearance-none border border-border-strong bg-surface transition-colors duration-150',
            'checked:border-primary checked:bg-primary indeterminate:border-primary indeterminate:bg-primary',
            'hover:border-fg-subtle checked:hover:border-primary-hover checked:hover:bg-primary-hover',
            'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring',
            'aria-invalid:border-error disabled:cursor-not-allowed disabled:opacity-50',
            box,
          )}
        />
        <HugeiconsIcon icon={Icon}
          aria-hidden
          strokeWidth={3}
          className={cx(
            'pointer-events-none relative text-primary-fg transition-[opacity,scale] duration-150 ease-emphasized',
            size === 'sm' ? 'size-2.5' : 'size-3',
            on ? 'scale-100 opacity-100' : 'scale-50 opacity-0',
          )}
        />
      </span>
      {(label || description) && (
        <span className="flex min-w-0 flex-col gap-0.5">
          {label && (
            <label
              htmlFor={id}
              className={cx('text-sm leading-5 font-medium text-fg', disabled ? 'opacity-50' : 'cursor-pointer')}
            >
              {label}
            </label>
          )}
          {description && (
            <span id={`${id}-desc`} className="text-xs text-fg-subtle">
              {description}
            </span>
          )}
        </span>
      )}
    </div>
  )
}
