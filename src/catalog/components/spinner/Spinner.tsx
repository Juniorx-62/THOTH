import { useEffect, useState } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type SpinnerVariant = 'ring' | 'dots' | 'bars' | 'stylus'
export type SpinnerTone = 'current' | 'primary' | 'muted' | 'success' | 'warning' | 'error'

const tones: Record<SpinnerTone, string> = {
  current: 'text-current',
  primary: 'text-primary-emphasis',
  muted: 'text-fg-subtle',
  success: 'text-success',
  warning: 'text-warning',
  error: 'text-error',
}

const sizes = { sm: 24, md: 40, lg: 56 }

export interface SpinnerProps {
  variant?: SpinnerVariant
  size?: keyof typeof sizes
  tone?: SpinnerTone
  /** Announced to screen readers. */
  label?: string
  /**
   * Wait this long (ms) before appearing, so fast responses never flash a
   * spinner. The status is still announced immediately.
   */
  delay?: number
  /** Writes the label next to the drawing ("Carregando"), instead of only announcing it. */
  showLabel?: boolean
  className?: string
}

/**
 * Indeterminate loader in four styles. "stylus" (the value is kept for compatibility) is
 * THOTH's brand loader: the diamond of the mark pulses inside the crescent.
 */
export function Spinner({ variant = 'ring', size = 'md', tone = 'primary', label = 'Carregando', delay = 0, showLabel = false, className }: SpinnerProps) {
  const px = sizes[size]
  const [shown, setShown] = useState(delay <= 0)
  useEffect(() => {
    if (delay <= 0) return setShown(true)
    setShown(false)
    const t = setTimeout(() => setShown(true), delay)
    return () => clearTimeout(t)
  }, [delay])
  return (
    <span
      role="status"
      aria-label={showLabel ? undefined : label}
      className={cx('inline-flex items-center gap-2 transition-opacity duration-200', !shown && 'opacity-0', className)}
    >
      <span aria-hidden className={cx('inline-grid place-items-center', tones[tone])}>
        {variant === 'ring' && (
          <svg width={px} height={px} viewBox="0 0 24 24" className="animate-spin motion-reduce:animate-none" aria-hidden>
            <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="2.5" opacity="0.2" />
            <path d="M21.5 12a9.5 9.5 0 0 0-9.5-9.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        )}
        {variant === 'dots' && (
          <span className="flex items-center" style={{ gap: px / 6 }} aria-hidden>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="animate-bounce rounded-full bg-current motion-reduce:animate-none"
                style={{ width: px / 4.5, height: px / 4.5, animationDelay: `${i * 0.12}s`, animationDuration: '0.9s' }}
              />
            ))}
          </span>
        )}
        {variant === 'bars' && (
          <span className="flex items-end" style={{ gap: px / 10, height: px }} aria-hidden>
            {/* With reduced motion the bars stop at one height and fade out in steps: stopped at
                different heights they read as a chart, not as loading. */}
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={cx('animate-pulse rounded-sm bg-current motion-reduce:!h-3/5 motion-reduce:animate-none', ['', 'motion-reduce:opacity-75', 'motion-reduce:opacity-50', 'motion-reduce:opacity-25'][i])}
                style={{ width: px / 7, height: `${40 + ((i * 23) % 60)}%`, animationDelay: `${i * 0.15}s`, animationDuration: '0.8s' }}
              />
            ))}
          </span>
        )}
        {variant === 'stylus' && (
          <svg width={px} height={px} viewBox="0 0 28 28" aria-hidden>
            <path d="M19.6 4L24 8.4L19.6 12.8L15.2 8.4Z" className="animate-pulse fill-accent motion-reduce:animate-none" />
            <path d="M11.92 1.67A12.5 12.5 0 1 0 26.33 16.08A10.2 10.2 0 0 1 11.92 1.67Z" className="fill-fg" />
          </svg>
        )}
      </span>
      {showLabel && <span className="text-sm text-fg-muted">{label}</span>}
    </span>
  )
}
