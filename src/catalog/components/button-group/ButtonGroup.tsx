import { createContext, useContext, type ButtonHTMLAttributes, type ReactNode, type Ref } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type ButtonGroupVariant = 'outline' | 'secondary' | 'primary'

interface GroupStyle {
  variant: ButtonGroupVariant
  size: 'sm' | 'md'
  orientation: 'horizontal' | 'vertical'
}

const GroupContext = createContext<GroupStyle>({ variant: 'outline', size: 'md', orientation: 'horizontal' })

export interface ButtonGroupProps {
  /** Accessible name of the group, e.g. "Navegar pelo calendário". */
  label: string
  orientation?: 'horizontal' | 'vertical'
  variant?: ButtonGroupVariant
  size?: 'sm' | 'md'
  /** Take the full width; the buttons share it equally. */
  fullWidth?: boolean
  children: ReactNode
  className?: string
}

/*
 * Joined edges: only the outer corners stay round and each button overlaps the
 * previous border by 1 px, so neighbours share a single line. The hovered and
 * the focused button rise above their neighbours to show their whole outline.
 */
const join = {
  horizontal:
    'flex-row [&>*]:rounded-none [&>*:first-child]:rounded-l-md [&>*:last-child]:rounded-r-md [&>*:not(:first-child)]:-ml-px',
  vertical:
    'flex-col [&>*]:rounded-none [&>*:first-child]:rounded-t-md [&>*:last-child]:rounded-b-md [&>*:not(:first-child)]:-mt-px',
}

/** Divider lines between filled buttons, which have no visible border of their own. */
const primaryDivider = {
  horizontal: '[&>*:not(:first-child)]:border-l-primary-fg/25',
  vertical: '[&>*:not(:first-child)]:border-t-primary-fg/25',
}

/**
 * Related actions joined into one block, side by side or stacked. Each button
 * keeps its own Tab stop and the group has a name for screen readers.
 */
export function ButtonGroup({ label, orientation = 'horizontal', variant = 'outline', size = 'md', fullWidth, children, className }: ButtonGroupProps) {
  return (
    <GroupContext.Provider value={{ variant, size, orientation }}>
      <div
        role="group"
        aria-label={label}
        className={cx(
          'isolate max-w-full',
          fullWidth ? 'flex w-full' : 'inline-flex',
          join[orientation],
          '[&>*]:relative [&>*:hover]:z-10 [&>*:focus-visible]:z-20',
          variant === 'primary' && primaryDivider[orientation],
          fullWidth && orientation === 'horizontal' && '[&>*]:flex-1',
          className,
        )}
      >
        {children}
      </div>
    </GroupContext.Provider>
  )
}

const variants: Record<ButtonGroupVariant, string> = {
  outline: 'border border-border-strong bg-surface text-fg hover:bg-muted',
  // A stronger border than a lone secondary button, so the lines between joined buttons stay visible.
  secondary: 'border border-border-strong bg-secondary text-secondary-fg shadow-highlight hover:bg-secondary-hover',
  primary: 'border border-primary bg-primary text-primary-fg hover:bg-primary-hover',
}

const sizes = {
  sm: { base: 'h-control-sm px-2.5 text-xs [&_svg]:size-3.5', icon: 'h-control-sm w-control-sm [&_svg]:size-3.5' },
  md: { base: 'h-control-md px-3 text-sm [&_svg]:size-4', icon: 'h-control-md w-control-md [&_svg]:size-4' },
}

export interface ButtonGroupItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode
  /** Icon after the text, e.g. an arrow for "Próximo". */
  endIcon?: ReactNode
  /** Show only the icon. The text passed as children stays as the name read aloud. */
  iconOnly?: boolean
  ref?: Ref<HTMLButtonElement>
}

/** A button styled to sit inside a ButtonGroup (takes the group's variant and size). */
export function ButtonGroupItem({ icon, endIcon, iconOnly, children, className, type = 'button', ...props }: ButtonGroupItemProps) {
  const { variant, size, orientation } = useContext(GroupContext)
  return (
    <button
      type={type}
      // Icon-only buttons show their text as a native tooltip for mouse users.
      title={iconOnly && typeof children === 'string' ? children : undefined}
      {...props}
      className={cx(
        'inline-flex shrink-0 items-center gap-2 font-medium whitespace-nowrap transition-colors duration-150',
        'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50',
        '[&_svg]:pointer-events-none [&_svg]:shrink-0',
        iconOnly ? cx(sizes[size].icon, 'justify-center') : cx(sizes[size].base, orientation === 'vertical' ? 'justify-start' : 'justify-center'),
        variants[variant],
        className,
      )}
    >
      {icon && (
        <span aria-hidden className="inline-flex">
          {icon}
        </span>
      )}
      {iconOnly ? <span className="sr-only">{children}</span> : children}
      {endIcon && !iconOnly && (
        <span aria-hidden className="inline-flex">
          {endIcon}
        </span>
      )}
    </button>
  )
}
