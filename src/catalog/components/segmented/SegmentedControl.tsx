import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { useScrollFade } from '../_shared/scroll-fade'
import { motion } from 'motion/react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface SegmentedOption<V extends string = string> {
  value: V
  label: ReactNode
  icon?: ReactNode
  /** Small count after the label, e.g. items per filter. */
  count?: number
  disabled?: boolean
}

export interface SegmentedControlProps<V extends string = string> {
  options: SegmentedOption<V>[]
  value: V
  onValueChange: (value: V) => void
  /** Accessible name of the group. */
  label: string
  size?: 'sm' | 'md'
  fullWidth?: boolean
  /** Hide labels and keep icons (labels stay available to screen readers). */
  iconOnly?: boolean
  className?: string
}

const sizes = {
  sm: 'h-control-sm text-xs px-2.5 gap-1.5 [&_svg]:size-3.5',
  md: 'h-control-md text-sm px-3 gap-2 [&_svg]:size-4',
}

/**
 * Single choice from a few mutually exclusive options that apply at once
 * (a view mode, a period, a filter). A radio group under the hood: one tab
 * stop, arrow keys move and select, Home/End jump to the ends.
 */
export function SegmentedControl<V extends string = string>({
  options,
  value,
  onValueChange,
  label,
  size = 'md',
  fullWidth,
  iconOnly,
  className,
}: SegmentedControlProps<V>) {
  const groupRef = useRef<HTMLDivElement>(null)
  const fade = useScrollFade(groupRef, options.length)
  const layoutId = useId()

  const move = (from: number, step: number) => {
    const enabled = options.filter((o) => !o.disabled)
    if (enabled.length === 0) return
    const current = enabled.findIndex((o) => o.value === options[from]?.value)
    const next = enabled[(current + step + enabled.length) % enabled.length]
    onValueChange(next.value)
    groupRef.current?.querySelector<HTMLButtonElement>(`[data-value="${CSS.escape(next.value)}"]`)?.focus()
  }

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const enabled = options.filter((o) => !o.disabled)
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') move(index, 1)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') move(index, -1)
    else if (e.key === 'Home' && enabled[0]) move(options.indexOf(enabled[0]), 0)
    else if (e.key === 'End' && enabled.length) move(options.indexOf(enabled[enabled.length - 1]), 0)
    else return
    e.preventDefault()
  }

  return (
    <div
      ref={groupRef}
      role="radiogroup"
      aria-label={label}
      style={fade.style}
      className={cx(
        'relative isolate inline-flex max-w-full min-w-0 items-center gap-0.5 overflow-x-auto rounded-lg border border-border bg-background-subtle p-0.5 [scrollbar-width:none]',
        fullWidth && 'flex w-full',
        className,
      )}
    >
      {options.map((o, i) => {
        const selected = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={iconOnly && typeof o.label === 'string' ? o.label : undefined}
            data-value={o.value}
            disabled={o.disabled}
            tabIndex={selected ? 0 : -1}
            onClick={() => onValueChange(o.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cx(
              'relative inline-flex shrink-0 items-center justify-center rounded-md font-medium whitespace-nowrap transition-colors duration-150',
              'focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40',
              sizes[size],
              fullWidth && 'flex-1',
              selected ? 'text-fg' : 'text-fg-muted hover:text-fg',
            )}
          >
            {selected && (
              <motion.span
                layoutId={layoutId}
                aria-hidden
                className="absolute inset-0 -z-10 rounded-md border border-border-strong bg-surface-elevated shadow-xs"
                transition={{ type: 'spring', bounce: 0.15, duration: 0.35 }}
              />
            )}
            {o.icon && <span aria-hidden className="inline-flex">{o.icon}</span>}
            {!iconOnly && <span>{o.label}</span>}
            {o.count !== undefined && <span className="font-mono text-2xs text-fg-subtle tabular-nums">{o.count}</span>}
          </button>
        )
      })}
    </div>
  )
}
