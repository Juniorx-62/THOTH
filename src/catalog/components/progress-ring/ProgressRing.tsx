import { useEffect, useId, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Tick02Icon } from '@hugeicons/core-free-icons'
import { useReducedMotionConfig } from 'motion/react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type ProgressRingTone = 'primary' | 'success' | 'warning' | 'error' | 'accent'
export type ProgressRingSize = 'sm' | 'md' | 'lg' | 'xl'

const tones: Record<ProgressRingTone, string> = {
  primary: 'text-primary',
  success: 'text-success',
  warning: 'text-warning',
  error: 'text-error',
  accent: 'text-accent',
}

/** Diameter, default stroke width and centre text per size. */
const sizes: Record<ProgressRingSize, { px: number; stroke: number; text: string; icon: string }> = {
  sm: { px: 20, stroke: 2.5, text: '', icon: '' },
  md: { px: 40, stroke: 4, text: 'text-3xs', icon: 'size-3.5' },
  lg: { px: 64, stroke: 6, text: 'text-sm', icon: 'size-5' },
  xl: { px: 104, stroke: 8, text: 'text-xl', icon: 'size-8' },
}

export interface ProgressRingProps {
  /** From 0 to `max`. Leave it out when you can't tell how much is left (indeterminate). */
  value?: number
  max?: number
  size?: ProgressRingSize
  /** Stroke width in px; each size has its own default. */
  thickness?: number
  tone?: ProgressRingTone
  /** Percentage in the middle (not on `sm`, which is too small for text). */
  showValue?: boolean
  /** Accessible name. Shown next to the ring with `showLabel`. */
  label?: string
  showLabel?: boolean
  /** Second line under the label, e.g. "12 de 20 arquivos". */
  description?: string
  /** Replaces the percentage, in the middle and for screen readers ("3 de 5"). */
  valueText?: string
  /** A check mark in the middle once the value reaches `max`. */
  doneIcon?: boolean
  /** Custom content for the middle (an icon, an avatar…). */
  children?: ReactNode
  className?: string
}

/**
 * Reduced motion from the OS or from a surrounding <MotionConfig reducedMotion="always">.
 * The OS setting is read after mount, so the server HTML and the first render match.
 */
function usePrefersReducedMotion() {
  const config = useReducedMotionConfig()
  const [os, setOs] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setOs(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return os || Boolean(config)
}

const keyframes = `@keyframes progress-ring-rotate{to{transform:rotate(360deg)}}
@keyframes progress-ring-dash{0%{stroke-dasharray:2 100;stroke-dashoffset:0}50%{stroke-dasharray:60 100;stroke-dashoffset:-14}100%{stroke-dasharray:60 100;stroke-dashoffset:-98}}`

/**
 * Circular progress: determinate (with the value in the middle) or
 * indeterminate. With reduced motion, the indeterminate ring stops spinning
 * and turns into a dashed ring, so it never looks like a fixed value.
 */
export function ProgressRing({
  value,
  max = 100,
  size = 'md',
  thickness,
  tone = 'primary',
  showValue = true,
  label = 'Progresso',
  showLabel = false,
  description,
  valueText,
  doneIcon = true,
  children,
  className,
}: ProgressRingProps) {
  const id = useId()
  const reduce = usePrefersReducedMotion()
  const indeterminate = value === undefined
  const { px, stroke: defaultStroke, text, icon } = sizes[size]
  const stroke = Math.min(px / 3, Math.max(1, thickness ?? defaultStroke))
  const r = (px - stroke) / 2
  const pct = indeterminate ? 0 : Math.min(100, Math.max(0, (value / Math.max(1e-9, max)) * 100))
  const done = !indeterminate && pct >= 100
  const spokenValue = valueText ?? `${Math.round(pct)}%`
  const centre =
    children ??
    (showValue && size !== 'sm' && !indeterminate ? (
      done && doneIcon ? (
        <HugeiconsIcon icon={Tick02Icon} aria-hidden className={cx(icon, 'text-current')} strokeWidth={2.5} />
      ) : (
        <span className={cx(text, 'font-semibold text-fg tabular-nums')}>{spokenValue}</span>
      )
    ) : null)

  return (
    <div className={cx('inline-flex max-w-full items-center gap-3', className)}>
      <div
        role="progressbar"
        aria-labelledby={showLabel ? `${id}-label` : undefined}
        aria-label={showLabel ? undefined : label}
        aria-describedby={showLabel && description ? `${id}-desc` : undefined}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
        aria-valuetext={indeterminate ? undefined : spokenValue}
        className={cx('relative grid shrink-0 place-items-center', tones[tone])}
        style={{ width: px, height: px }}
      >
        <svg width={px} height={px} viewBox={`0 0 ${px} ${px}`} aria-hidden className="absolute inset-0">
          <circle cx={px / 2} cy={px / 2} r={r} fill="none" className="stroke-muted" strokeWidth={stroke} />
          {indeterminate ? (
            reduce ? (
              <circle cx={px / 2} cy={px / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} pathLength={100} strokeDasharray="4 6" />
            ) : (
              <g style={{ transformOrigin: 'center', animation: 'progress-ring-rotate 1.4s linear infinite' }}>
                <circle
                  cx={px / 2}
                  cy={px / 2}
                  r={r}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  pathLength={100}
                  transform={`rotate(-90 ${px / 2} ${px / 2})`}
                  style={{ animation: 'progress-ring-dash 1.4s ease-in-out infinite' }}
                />
              </g>
            )
          ) : (
            pct > 0 && (
              <circle
                cx={px / 2}
                cy={px / 2}
                r={r}
                fill="none"
                stroke="currentColor"
                strokeWidth={stroke}
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray="100 100"
                strokeDashoffset={100 - pct}
                transform={`rotate(-90 ${px / 2} ${px / 2})`}
                className={reduce ? undefined : 'transition-[stroke-dashoffset] duration-500 ease-emphasized'}
              />
            )
          )}
        </svg>
        {centre && (
          <span aria-hidden className="relative grid place-items-center leading-none">
            {centre}
          </span>
        )}
        {indeterminate && <style>{keyframes}</style>}
      </div>
      {showLabel && (
        <div className="flex min-w-0 flex-col">
          <span id={`${id}-label`} className="truncate text-sm font-medium text-fg">
            {label}
          </span>
          {description && (
            <span id={`${id}-desc`} className="truncate text-xs text-fg-muted">
              {description}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
