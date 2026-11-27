import { MARK_BODY_PATH, MARK_ACCENT_PATH, SYMBOL_VIEWBOX, WORDMARK_PATH, WORDMARK_VIEWBOX } from '@brand/geometry'
import { cn } from '~/lib/utils'

interface SymbolProps {
  size?: number
  /** 'brand' = crescent in the text colour + diamond in the accent colour; 'mono' = currentColor only. */
  tone?: 'brand' | 'mono'
  className?: string
  title?: string
}

/** The THOTH symbol: a crescent and a diamond ("Lua e amostra"). Paths come from brand/geometry.ts. */
export function ThothSymbol({ size = 24, tone = 'brand', className, title }: SymbolProps) {
  return (
    <svg
      viewBox={SYMBOL_VIEWBOX}
      width={size}
      height={size}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn('shrink-0', className)}
    >
      <path d={MARK_ACCENT_PATH} className={tone === 'brand' ? 'fill-accent' : 'fill-current'} />
      <path d={MARK_BODY_PATH} fillRule="evenodd" className="fill-current" />
    </svg>
  )
}

export function ThothWordmark({ height = 12, className }: { height?: number; className?: string }) {
  return (
    <svg viewBox={WORDMARK_VIEWBOX} height={height} width={(height * 103.6) / 21.2} aria-hidden className={cn('shrink-0', className)}>
      <path d={WORDMARK_PATH} fillRule="evenodd" className="fill-current" />
    </svg>
  )
}

/** Horizontal lockup: symbol + wordmark (wordmark cap height ≈ 0.59 × symbol). */
export function ThothLogo({ size = 22, className }: { size?: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center text-fg', className)} style={{ gap: size * 0.36 }} role="img" aria-label="THOTH">
      <ThothSymbol size={size} />
      <ThothWordmark height={size * 0.56} />
    </span>
  )
}
