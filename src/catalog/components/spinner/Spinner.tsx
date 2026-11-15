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

const sizes = { sm: 16, md: 24, lg: 36 }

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
  className?: string
}

/**
 * Indeterminate loader in four styles. "stylus" is THOTH's brand loader:
 * the stylus writes across the lunar disc.
 */
export function Spinner({ variant = 'ring', size = 'md', tone = 'primary', label = 'Carregando', delay = 0, className }: SpinnerProps) {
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
      aria-label={label}
      className={cx('inline-grid place-items-center transition-opacity duration-200', !shown && 'opacity-0', tones[tone], className)}
    >
      {variant === 'ring' && (
        <svg width={px} height={px} viewBox="0 0 24 24" className="animate-spin" aria-hidden>
          <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="2.5" opacity="0.2" />
          <path d="M21.5 12a9.5 9.5 0 0 0-9.5-9.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}
      {variant === 'dots' && (
        <span className="flex items-center" style={{ gap: px / 6 }} aria-hidden>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="animate-bounce rounded-full bg-current"
              style={{ width: px / 4.5, height: px / 4.5, animationDelay: `${i * 0.12}s`, animationDuration: '0.9s' }}
            />
          ))}
        </span>
      )}
      {variant === 'bars' && (
        <span className="flex items-end" style={{ gap: px / 10, height: px }} aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="animate-pulse rounded-sm bg-current"
              style={{ width: px / 7, height: `${40 + ((i * 23) % 60)}%`, animationDelay: `${i * 0.15}s`, animationDuration: '0.8s' }}
            />
          ))}
        </span>
      )}
      {variant === 'stylus' && (
        <svg width={px} height={px} viewBox="0 0 28 28" aria-hidden>
          <path
            d="M23.5 11.75V16.25H15C11.8 16.25 9.55 16.62 7.95 17.35C8.85 13.8 11.4 11.75 15 11.75Z"
            fill="currentColor"
            className="origin-[23.5px_14px] animate-stylus"
          />
          <path
            fillRule="evenodd"
            d="M14 1.5a12.5 12.5 0 1 1 0 25a12.5 12.5 0 0 1 0-25Zm0 4.5a8 8 0 1 0 0 16a8 8 0 0 0 0-16Z"
            className="fill-fg"
          />
        </svg>
      )}
    </span>
  )
}
