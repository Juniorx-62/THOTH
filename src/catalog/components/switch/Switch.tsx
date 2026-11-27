import { useId, type ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type SwitchSize = 'sm' | 'md' | 'lg'
export type SwitchColor = 'primary' | 'success' | 'warning' | 'error' | 'accent'

const track: Record<SwitchSize, string> = {
  sm: 'h-4 w-7',
  md: 'h-5 w-9',
  lg: 'h-6 w-11',
}
const thumb: Record<SwitchSize, string> = {
  sm: 'size-3 data-[on=true]:translate-x-3',
  md: 'size-4 data-[on=true]:translate-x-4',
  lg: 'size-5 data-[on=true]:translate-x-5',
}
const colors: Record<SwitchColor, string> = {
  primary: 'aria-checked:bg-primary',
  success: 'aria-checked:bg-success',
  warning: 'aria-checked:bg-warning',
  error: 'aria-checked:bg-error',
  accent: 'aria-checked:bg-accent',
}

export interface SwitchProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  label?: ReactNode
  description?: ReactNode
  size?: SwitchSize
  color?: SwitchColor
  labelPosition?: 'start' | 'end'
  disabled?: boolean
  className?: string
  'aria-label'?: string
}

export function Switch({
  checked,
  onCheckedChange,
  label,
  description,
  size = 'md',
  color = 'primary',
  labelPosition = 'end',
  disabled,
  className,
  'aria-label': ariaLabel,
}: SwitchProps) {
  const id = useId()
  const control = (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label ? undefined : ariaLabel}
      aria-describedby={description ? `${id}-desc` : undefined}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cx(
        'relative inline-flex shrink-0 items-center rounded-full bg-border-strong p-0.5 transition-colors duration-200 ease-standard',
        // The tap target is larger than the drawing: an invisible 6px (12px on touch) margin around the track.
        "after:absolute after:-inset-1.5 after:content-[''] pointer-coarse:after:-inset-3",
        'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50',
        track[size],
        colors[color],
      )}
    >
      <span
        data-on={checked}
        className={cx(
          'pointer-events-none block rounded-full bg-white shadow-sm ring-1 ring-black/5 transition-transform duration-200 ease-emphasized',
          thumb[size],
        )}
      />
    </button>
  )
  if (!label) return <span className={className}>{control}</span>
  return (
    <div className={cx('flex items-start gap-3', labelPosition === 'start' && 'flex-row-reverse justify-between', className)}>
      <span className={size === 'lg' ? 'pt-0' : 'pt-px'}>{control}</span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <label htmlFor={id} className={cx('text-sm font-medium text-fg', disabled ? 'opacity-50' : 'cursor-pointer')}>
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
