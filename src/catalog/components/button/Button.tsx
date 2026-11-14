import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import { LoaderCircle } from 'lucide-react'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

const base =
  'relative inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap font-medium ' +
  'transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-standard ' +
  'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring ' +
  'disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-wait active:translate-y-px ' +
  '[&_svg]:pointer-events-none [&_svg]:shrink-0'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-fg shadow-xs hover:bg-primary-hover',
  secondary: 'border border-border bg-secondary text-secondary-fg shadow-highlight hover:bg-secondary-hover',
  outline: 'border border-border-strong text-fg hover:border-fg-subtle hover:bg-muted',
  ghost: 'text-fg-muted hover:bg-muted hover:text-fg',
  destructive: 'border border-error/30 bg-error/12 text-error hover:border-error/50 hover:bg-error/20',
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
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses(variant, size, cx(fullWidth && 'w-full', className))}
      {...props}
    >
      {loading ? <LoaderCircle className="animate-spin" aria-hidden /> : leftIcon}
      {children}
      {rightIcon}
    </button>
  )
}
