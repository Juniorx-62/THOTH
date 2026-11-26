import type { HTMLAttributes, ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface SoftSurfaceProps extends HTMLAttributes<HTMLDivElement> {
  /** `raised` looks pushed out, `inset` pressed in, `flat` has only the outline. */
  depth?: 'raised' | 'inset' | 'flat'
  rounded?: 'lg' | 'xl' | '2xl'
  padding?: 'sm' | 'md' | 'lg'
  children?: ReactNode
}

const radius = { lg: 'rounded-lg', xl: 'rounded-xl', '2xl': 'rounded-2xl' }
const pad = { sm: 'p-3', md: 'p-5', lg: 'p-7' }

/**
 * Soft ("neumorphic") surface: two shadows, one lighter and one darker, make a card look
 * raised or pressed. The classic version fails contrast, so this one keeps a visible 1px
 * outline from the theme's border colour and never uses the shadow as the only edge.
 */
export function SoftSurface({ depth = 'raised', rounded = 'xl', padding = 'md', className, children, ...rest }: SoftSurfaceProps) {
  const shadow =
    depth === 'raised'
      ? 'shadow-[6px_6px_14px_color-mix(in_oklab,black_24%,transparent),-6px_-6px_14px_color-mix(in_oklab,var(--color-background)_90%,white)]'
      : depth === 'inset'
        ? 'shadow-[inset_4px_4px_10px_color-mix(in_oklab,black_24%,transparent),inset_-4px_-4px_10px_color-mix(in_oklab,var(--color-background)_90%,white)]'
        : ''
  return (
    <div {...rest} className={cx('border border-border bg-background text-fg', radius[rounded], pad[padding], shadow, className)}>
      {children}
    </div>
  )
}
