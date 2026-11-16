import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { cn } from '~/lib/utils'
import { beginScrub, clampValue, formatNumber, modifierFactor, parseCssNumber, parseNumber, roundTo } from './scrub'

export interface ScrubInputProps {
  /** Current number; null shows `display` instead (auto, normal…). */
  value: number | null
  display?: string
  /** Unit of `value`: a typed "16px" counts as a number when it matches. */
  unit?: string
  /** Visible unit after the field. */
  suffix?: ReactNode
  min?: number
  max?: number
  step?: number
  /** Pointer travel per step, in px. */
  sensitivity?: number
  /** Where a drag starts when `value` is null (the measured size of "auto"). */
  scrubFrom?: () => number
  onChange: (value: number) => void
  /** Text that is not a plain number ("auto", "2rem"). Return false to reject it. */
  onText?: (text: string) => boolean | void
  onScrubStart?: () => void
  onScrubEnd?: () => void
  /** Show a decimal comma (labels for people) instead of a dot (CSS). */
  comma?: boolean
  size?: 'xs' | 'sm'
  align?: 'left' | 'center' | 'right'
  /** Marks a value the inspector changed. */
  changed?: boolean
  disabled?: boolean
  id?: string
  className?: string
  title?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
}

/**
 * A number you can type or drag: press and drag sideways to change it (Shift
 * ×10, Alt ×0.1), click to type, ↑/↓ to step. Keeps the spinbutton role, so
 * screen readers announce the value.
 */
export function ScrubInput({
  value,
  display,
  unit = '',
  suffix,
  min,
  max,
  step = 1,
  sensitivity,
  scrubFrom,
  onChange,
  onText,
  onScrubStart,
  onScrubEnd,
  comma = false,
  size = 'sm',
  align = 'left',
  changed,
  disabled,
  id,
  className,
  title,
  ...aria
}: ScrubInputProps) {
  const input = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState<string | null>(null)
  const [invalid, setInvalid] = useState(false)
  const [scrubbing, setScrubbing] = useState(false)
  const invalidTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const shown = value === null ? (display ?? '') : formatNumber(value, comma)
  const start = () => value ?? scrubFrom?.() ?? 0
  const clamp = (n: number) => clampValue(n, min, max)

  const flashInvalid = () => {
    setInvalid(true)
    clearTimeout(invalidTimer.current)
    invalidTimer.current = setTimeout(() => setInvalid(false), 1400)
  }

  const commit = (text: string): boolean => {
    const t = text.trim()
    if (!t || t === shown) return true
    const n = parseNumber(t)
    if (n !== null) {
      onChange(clamp(n))
      return true
    }
    const css = parseCssNumber(t)
    if (css && css.unit === unit.toLowerCase()) {
      onChange(clamp(css.value))
      return true
    }
    if (onText && onText(t) !== false) return true
    flashInvalid()
    return false
  }

  const onPointerDown = (e: PointerEvent<HTMLInputElement>) => {
    if (disabled || draft !== null) return // already typing: let the caret move
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.preventDefault() // no focus or text selection yet: this may become a drag
    const el = e.currentTarget
    beginScrub(e.nativeEvent, el, {
      value: start,
      onChange: (v) => onChange(v),
      step,
      min,
      max,
      sensitivity,
      onStart: () => {
        setScrubbing(true)
        onScrubStart?.()
      },
      onEnd: (moved, cancelled) => {
        setScrubbing(false)
        if (moved) onScrubEnd?.()
        else if (!cancelled) {
          el.focus()
          el.select()
        }
      },
    })
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const dir = e.key === 'ArrowUp' || e.key === 'PageUp' ? 1 : e.key === 'ArrowDown' || e.key === 'PageDown' ? -1 : 0
    if (dir) {
      e.preventDefault()
      const f = e.key.startsWith('Page') ? 10 : modifierFactor(e)
      const base = draft !== null ? (parseNumber(draft) ?? parseCssNumber(draft)?.value ?? start()) : start()
      const next = clamp(roundTo(base + dir * step * f, step * f))
      onChange(next)
      setDraft(formatNumber(next, comma))
      requestAnimationFrame(() => input.current?.select())
      return
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      if (draft !== null && commit(draft)) {
        setDraft(null)
        requestAnimationFrame(() => {
          setDraft(input.current?.value ?? null)
          input.current?.select()
        })
      }
    } else if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      setDraft(null)
      input.current?.blur()
    }
  }

  return (
    <span
      className={cn(
        'group/scrub relative inline-flex min-w-0 items-center rounded-md border bg-surface transition-colors',
        size === 'xs' ? 'h-6' : 'h-control-sm',
        invalid ? 'border-error' : changed ? 'border-primary/60' : 'border-border',
        !disabled && 'focus-within:border-ring hover:border-border-strong',
        scrubbing && 'border-ring',
        disabled && 'opacity-50',
        className,
      )}
    >
      <input
        ref={input}
        id={id}
        type="text"
        inputMode="decimal"
        role="spinbutton"
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
        title={title}
        aria-valuenow={value ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={value === null ? display : `${formatNumber(value, true)}${unit ? ` ${unit}` : ''}`}
        aria-invalid={invalid || undefined}
        {...aria}
        value={draft ?? shown}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={(e) => {
          setDraft(e.target.value)
          e.target.select()
        }}
        onBlur={() => {
          if (draft !== null) commit(draft)
          setDraft(null)
        }}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        className={cn(
          'h-full w-full min-w-0 bg-transparent font-mono text-fg tabular-nums outline-none placeholder:text-fg-subtle',
          size === 'xs' ? 'px-1 text-2xs' : 'px-2 text-xs',
          align === 'center' && 'text-center',
          align === 'right' && 'text-right',
          draft === null && !disabled ? 'cursor-ew-resize touch-pan-y select-none' : 'cursor-text',
        )}
      />
      {suffix && <span className="pointer-events-none shrink-0 pr-2 font-mono text-2xs text-fg-subtle">{suffix}</span>}
    </span>
  )
}
