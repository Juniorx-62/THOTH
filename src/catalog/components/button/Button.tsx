import { useEffect, useId, useState, type ButtonHTMLAttributes, type MouseEvent, type ReactNode, type Ref } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { LoaderCircleIcon, SquareLock01Icon } from '@hugeicons/core-free-icons'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

const base =
  'relative inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap font-medium ' +
  'transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-standard ' +
  'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring ' +
  'disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-wait aria-busy:active:translate-y-0 active:translate-y-px ' +
  '[&_svg]:pointer-events-none [&_svg]:shrink-0'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-fg shadow-xs ring-1 ring-inset ring-black/15 hover:bg-primary-hover',
  secondary: 'border border-border bg-secondary text-secondary-fg shadow-highlight hover:bg-secondary-hover',
  outline: 'border border-border-strong text-fg hover:border-fg-subtle hover:bg-muted',
  ghost: 'text-fg-muted hover:bg-muted hover:text-fg',
  // The tint stays light so the red text keeps 4.5:1 on every surface, also on hover.
  destructive: 'border border-error/30 bg-error/8 text-error hover:border-error/60',
  link: 'h-auto! px-0! text-primary-emphasis underline-offset-4 hover:underline',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-control-sm rounded-md px-2.5 text-sm [&_svg]:size-3.5',
  md: 'h-control-md rounded-md px-3 text-sm [&_svg]:size-4',
  lg: 'h-control-lg rounded-lg px-4 text-base [&_svg]:size-4',
  icon: 'size-control-md rounded-md [&_svg]:size-4',
  'icon-sm': 'size-control-sm rounded-md [&_svg]:size-3.5',
}

/** Class recipe — use it to style links or other elements as buttons. */
export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cx(base, variants[variant], sizes[size], className)
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  fullWidth?: boolean
  /**
   * Instead of a silent disabled button: keep it focusable, explain what is
   * missing on hover, focus or click, and never run onClick.
   */
  disabledReason?: string
  ref?: Ref<HTMLButtonElement>
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth,
  disabled,
  className,
  children,
  type = 'button',
  disabledReason,
  onClick,
  ...props
}: ButtonProps) {
  const reasonId = useId()
  const [explain, setExplain] = useState(false)
  const blocked = !!disabledReason && !disabled && !loading

  useEffect(() => {
    if (!explain) return
    const t = setTimeout(() => setExplain(false), 2600)
    return () => clearTimeout(t)
  }, [explain])

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    // Busy, not disabled: a disabled button drops the keyboard focus to the
    // page while the action runs. It stays focusable and ignores clicks
    // (and form submission) until it finishes.
    if (loading) {
      e.preventDefault()
      return
    }
    if (blocked) {
      e.preventDefault()
      setExplain(true)
      return
    }
    onClick?.(e)
  }

  return (
    <button
      type={type}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={blocked || loading || undefined}
      aria-describedby={blocked ? reasonId : undefined}
      onClick={handleClick}
      onBlur={() => setExplain(false)}
      className={buttonClasses(variant, size, cx('group/btn', fullWidth && 'w-full', blocked && 'cursor-not-allowed opacity-60 active:translate-y-0', className))}
      {...props}
    >
      {loading ? <HugeiconsIcon icon={LoaderCircleIcon} className="animate-spin" aria-hidden /> : blocked ? <HugeiconsIcon icon={SquareLock01Icon} aria-hidden /> : leftIcon}
      {children}
      {rightIcon}
      {blocked && (
        <span
          id={reasonId}
          role="tooltip"
          className={cx(
            'pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-max max-w-60 -translate-x-1/2 rounded-md border border-border-strong bg-surface-overlay px-2.5 py-1.5 text-left text-xs font-normal whitespace-normal text-fg shadow-lg transition-opacity duration-150',
            explain ? 'opacity-100' : 'opacity-0 group-hover/btn:opacity-100 group-focus-visible/btn:opacity-100',
          )}
        >
          {disabledReason}
        </span>
      )}
    </button>
  )
}
