import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import { StarIcon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface RatingProps {
  /** What is being rated, e.g. "Avalie a entrega". Always the accessible name. */
  label: string
  /** Show the label above the stars (otherwise only screen readers read it). */
  showLabel?: boolean
  /** 0 means no rating yet. Read-only ratings may have any fraction (4,3). */
  value: number
  onValueChange?: (value: number) => void
  /** How many stars. */
  max?: number
  /** Half-star steps (0,5). */
  allowHalf?: boolean
  /** Choosing the current value again clears the rating. */
  clearable?: boolean
  /** Display only: shows the value, without taking input. */
  readOnly?: boolean
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  /** One word per star, shown beside the stars and read with each option. */
  labels?: string[]
  /** Show the number beside the stars ("4,5"). */
  showValue?: boolean
  /** Drawn for each step; any Hugeicons icon works (FavouriteIcon, ThumbsUpIcon…). */
  icon?: IconSvgElement
  /** Sends the value with a form. */
  name?: string
  className?: string
}

const sizes = {
  sm: { icon: 'size-4', pad: 'p-1', text: 'text-xs' },
  md: { icon: 'size-6', pad: 'p-1', text: 'text-sm' },
  lg: { icon: 'size-8', pad: 'p-1', text: 'text-base' },
}

const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
/** "1 estrela", "1,5 estrela", "2 estrelas": in Portuguese, the plural starts at 2. */
const stars = (n: number) => `${number.format(n)} ${n < 2 ? 'estrela' : 'estrelas'}`

/**
 * Star rating as a radio group (one radio per step): a single Tab stop, arrows
 * change the value, Home/End go to the ends. Hovering previews the value
 * before the click; read-only mode is an image with the value as its name.
 */
export function Rating({
  label,
  showLabel,
  value,
  onValueChange,
  max = 5,
  allowHalf = false,
  clearable = false,
  readOnly = false,
  disabled = false,
  size = 'md',
  labels,
  showValue = false,
  icon: Icon = StarIcon,
  name,
  className,
}: RatingProps) {
  const labelId = useId()
  const groupRef = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const step = allowHalf ? 0.5 : 1
  const interactive = !readOnly && !disabled
  const shown = interactive && hover !== null ? hover : value
  const s = sizes[size]
  const wordFor = (v: number) => (labels && v > 0 ? labels[Math.ceil(v) - 1] : undefined)
  const optionName = (v: number) => [stars(v), wordFor(v)].filter(Boolean).join(', ')
  // Roving tab stop: the checked radio, or the first one while there is no rating.
  const tabStop = value > 0 ? Math.min(max, Math.max(step, Math.round(value / step) * step)) : step

  const choose = (next: number, focus: boolean) => {
    if (!interactive) return
    onValueChange?.(next)
    if (focus) groupRef.current?.querySelector<HTMLElement>(`[data-value="${Math.max(next, step)}"]`)?.focus()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!interactive) return
    const current = value || 0
    let next: number
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = Math.min(max, current + step)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = Math.max(step, current - step)
    else if (e.key === 'Home') next = step
    else if (e.key === 'End') next = max
    else if (e.key === ' ' || e.key === 'Enter') next = Number((e.currentTarget as HTMLElement).dataset.value)
    else if ((e.key === 'Delete' || e.key === 'Backspace') && clearable) next = 0
    else return
    e.preventDefault()
    setHover(null)
    choose(next, true)
  }

  const onClick = (v: number) => {
    if (!interactive) return
    // Clearing while the pointer still rests on the star must show the empty state at once.
    setHover(null)
    choose(clearable && v === value ? 0 : v, false)
  }

  const readout = showValue || labels
  const readoutText = [showValue && shown > 0 ? number.format(shown) : '', wordFor(shown) ?? ''].filter(Boolean).join(' · ')

  const icons = Array.from({ length: max }, (_, i) => {
    const fill = Math.min(1, Math.max(0, shown - i))
    return (
      <span key={i} aria-hidden className="relative inline-flex">
        <HugeiconsIcon icon={Icon} aria-hidden className={cx(s.icon, 'text-fg-subtle/45')} strokeWidth={1.5} />
        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
          <HugeiconsIcon icon={Icon} aria-hidden
            className={cx(s.icon, 'max-w-none transition-colors duration-150', hover !== null && interactive ? 'text-accent/75' : 'text-accent')}
            fill="currentColor"
            strokeWidth={1.5}
          />
        </span>
      </span>
    )
  })

  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      {showLabel && (
        <span id={labelId} className="text-sm font-medium text-fg">
          {label}
        </span>
      )}
      <div className="flex items-center gap-2">
        {readOnly ? (
          <div role="img" aria-label={`${label}: ${number.format(value)} de ${max}${wordFor(value) ? `, ${wordFor(value)}` : ''}`} className="-m-1 flex items-center">
            {icons.map((star, i) => (
              <span key={i} className={cx('inline-flex', s.pad)}>
                {star}
              </span>
            ))}
          </div>
        ) : (
          <div
            ref={groupRef}
            role="radiogroup"
            aria-label={showLabel ? undefined : label}
            aria-labelledby={showLabel ? labelId : undefined}
            aria-disabled={disabled || undefined}
            onPointerLeave={() => setHover(null)}
            className={cx('-m-1 flex items-center', disabled && 'opacity-50')}
          >
            {icons.map((star, i) => {
              const halves = allowHalf ? [i + 0.5, i + 1] : [i + 1]
              return (
                <span
                  key={i}
                  className={cx(
                    'relative inline-flex rounded-md transition-transform duration-150 motion-reduce:transition-none',
                    s.pad,
                    interactive && 'hover:scale-110',
                    'has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-1 has-[:focus-visible]:outline-ring',
                  )}
                >
                  {star}
                  {halves.map((v, h) => (
                    <span
                      key={v}
                      role="radio"
                      aria-checked={v === value}
                      aria-label={optionName(v)}
                      aria-disabled={disabled || undefined}
                      tabIndex={interactive && v === tabStop ? 0 : -1}
                      data-value={v}
                      onClick={() => onClick(v)}
                      onPointerEnter={() => interactive && setHover(v)}
                      onKeyDown={onKeyDown}
                      className={cx(
                        'absolute inset-y-0 outline-none',
                        halves.length === 1 ? 'inset-x-0' : h === 0 ? 'left-0 w-1/2' : 'right-0 w-1/2',
                        interactive ? 'cursor-pointer' : 'cursor-not-allowed',
                      )}
                    />
                  ))}
                </span>
              )
            })}
          </div>
        )}
        {readout && (
          <span aria-hidden className={cx('min-w-[4ch] text-fg-muted tabular-nums', s.text)}>
            {readoutText}
          </span>
        )}
      </div>
      {name && <input type="hidden" name={name} value={value} />}
    </div>
  )
}
