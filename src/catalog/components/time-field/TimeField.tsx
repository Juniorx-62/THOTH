import { useEffect, useId, useRef, useState, type ChangeEvent, type ClipboardEvent, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, Cancel01Icon, Clock01Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

type Segment = 'hour' | 'minute' | 'second' | 'period'
type Period = 'AM' | 'PM'

interface Parts {
  hour: number | null
  minute: number | null
  second: number | null
  period: Period | null
}

export interface TimeFieldProps {
  label: string
  /** "HH:MM" (or "HH:MM:SS" with seconds) in 24-hour time; null while empty or incomplete. */
  value: string | null
  onValueChange: (value: string | null) => void
  /** Adds a seconds segment. */
  withSeconds?: boolean
  /** 12-hour clock with AM/PM. The value stays in 24-hour time. */
  hourCycle?: 12 | 24
  /** Earliest allowed time, "HH:MM". */
  min?: string
  /** Latest allowed time, "HH:MM". */
  max?: string
  /** Minutes move in this step with the arrows (15 → 00, 15, 30, 45); other minutes show an error. */
  minuteStep?: number
  hint?: string
  /** Error from outside; takes the place of the built-in messages. */
  error?: string
  required?: boolean
  disabled?: boolean
  /** Show a button that empties the field. */
  clearable?: boolean
  /** Sends the value with a form. */
  name?: string
  className?: string
}

const pad = (n: number) => String(n).padStart(2, '0')
const empty: Parts = { hour: null, minute: null, second: null, period: null }

/** Minutes since midnight, for comparing "HH:MM[:SS]" strings. */
const toMinutes = (t: string) => {
  const [h = 0, m = 0, s = 0] = t.split(':').map(Number)
  return h * 60 + m + s / 60
}

function parse(value: string | null, cycle: 12 | 24): Parts {
  const m = value?.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/)
  if (!m) return empty
  const h = Number(m[1])
  return {
    hour: cycle === 24 ? h : h % 12 || 12,
    minute: Number(m[2]),
    second: m[3] ? Number(m[3]) : 0,
    period: cycle === 12 ? (h >= 12 ? 'PM' : 'AM') : null,
  }
}

const words = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/**
 * Time input split into segments (hours, minutes, optional seconds and AM/PM),
 * each one a spinbutton: ↑/↓ change it, digits fill it and jump to the next
 * one, ←/→ move between them. 24-hour by default, with limits and a minute step.
 */
export function TimeField({
  label,
  value,
  onValueChange,
  withSeconds = false,
  hourCycle = 24,
  min,
  max,
  minuteStep = 1,
  hint,
  error,
  required,
  disabled,
  clearable = true,
  name,
  className,
}: TimeFieldProps) {
  const id = useId()
  const [parts, setParts] = useState<Parts>(() => parse(value, hourCycle))
  const [touched, setTouched] = useState(false)
  const sent = useRef(value)
  /** First digit typed into a segment, waiting for the second one. */
  const pending = useRef<{ seg: Segment; text: string } | null>(null)
  const refs = useRef<Partial<Record<Segment, HTMLInputElement | null>>>({})
  const segments: Segment[] = ['hour', 'minute', ...(withSeconds ? (['second'] as const) : []), ...(hourCycle === 12 ? (['period'] as const) : [])]

  // A new value from outside (not the one we just sent) replaces the segments.
  useEffect(() => {
    if (value === sent.current) return
    sent.current = value
    setParts(parse(value, hourCycle))
  }, [value, hourCycle])

  const toValue = (p: Parts) => {
    if (p.hour === null || p.minute === null || (withSeconds && p.second === null) || (hourCycle === 12 && p.period === null)) return null
    const h = hourCycle === 24 ? p.hour : (p.hour % 12) + (p.period === 'PM' ? 12 : 0)
    return `${pad(h)}:${pad(p.minute)}${withSeconds ? `:${pad(p.second ?? 0)}` : ''}`
  }

  const commit = (next: Parts) => {
    setParts(next)
    const v = toValue(next)
    if (v === sent.current) return
    sent.current = v
    onValueChange(v)
  }

  const range = (seg: Exclude<Segment, 'period'>): [number, number] =>
    seg === 'hour' ? (hourCycle === 24 ? [0, 23] : [1, 12]) : seg === 'minute' && minuteStep > 1 ? [0, 60 - minuteStep] : [0, 59]

  const focusSegment = (from: Segment, offset: number) => {
    pending.current = null
    const next = segments[segments.indexOf(from) + offset]
    if (next) refs.current[next]?.focus()
  }

  /** Hour of a "HH:MM" limit, in the clock the field shows. */
  const limitHour = (t: string | undefined) => {
    if (!t) return undefined
    const h = Number(t.split(':')[0])
    return hourCycle === 24 ? h : h % 12 || 12
  }

  const step = (seg: Segment, dir: 1 | -1) => {
    pending.current = null
    if (seg === 'period') return commit({ ...parts, period: parts.period === 'AM' ? 'PM' : 'AM' })
    const [lo, hi] = range(seg)
    const inc = seg === 'minute' ? minuteStep : 1
    const cur = parts[seg]
    let next: number
    if (cur === null) next = dir > 0 ? (seg === 'hour' ? (limitHour(min) ?? lo) : lo) : seg === 'hour' ? (limitHour(max) ?? hi) : hi
    else {
      // Snap to the grid first: 07 with a 15-minute step goes up to 15 or down to 00.
      next = dir > 0 ? Math.floor(cur / inc) * inc + inc : Math.ceil(cur / inc) * inc - inc
      if (next > hi) next = lo
      if (next < lo) next = hi
    }
    commit({ ...parts, [seg]: next })
  }

  const typeDigit = (seg: Exclude<Segment, 'period'>, digit: string) => {
    const [lo, hi] = seg === 'minute' ? [0, 59] : range(seg)
    const before = pending.current?.seg === seg ? pending.current.text : ''
    let text = before + digit
    if (Number(text) > hi) text = digit
    const n = Number(text)
    // Complete when it has two digits or no second digit could still fit ("7" in minutes → 07).
    const done = text.length === 2 || n * 10 > hi
    pending.current = done ? null : { seg, text }
    if (n >= lo) commit({ ...parts, [seg]: n })
    if (done && n >= lo) focusSegment(seg, 1)
  }

  const onKeyDown = (seg: Segment, e: KeyboardEvent<HTMLInputElement>) => {
    const k = e.key
    // Tab, Enter (submits the form), Esc and shortcuts keep their usual behaviour.
    if (e.ctrlKey || e.metaKey || e.altKey || k === 'Tab' || k === 'Enter' || k === 'Escape') return
    if (k === 'ArrowUp' || k === 'ArrowDown') step(seg, k === 'ArrowUp' ? 1 : -1)
    else if (k === 'ArrowRight' || k === ':' || k === '.') focusSegment(seg, 1)
    else if (k === 'ArrowLeft') focusSegment(seg, -1)
    else if ((k === 'Home' || k === 'End') && seg !== 'period') {
      const [lo, hi] = range(seg)
      commit({ ...parts, [seg]: k === 'Home' ? lo : hi })
    } else if (k === 'Backspace' || k === 'Delete') {
      pending.current = null
      if (parts[seg] === null && k === 'Backspace') focusSegment(seg, -1)
      else commit({ ...parts, [seg]: null })
    } else if (seg === 'period' && /^[ap]$/i.test(k)) {
      commit({ ...parts, period: k.toLowerCase() === 'a' ? 'AM' : 'PM' })
      focusSegment(seg, 1)
    } else if (seg !== 'period' && /^\d$/.test(k)) typeDigit(seg, k)
    else if (k.length > 1) return // other named keys (F5, PageUp…): leave them alone
    // Handled here, and any other character is ignored: nothing reaches the input itself.
    e.preventDefault()
  }

  // Virtual keyboards may skip keydown: read the typed character from the input event instead.
  const onChange = (seg: Segment, e: ChangeEvent<HTMLInputElement>) => {
    const native = e.nativeEvent as InputEvent
    if (native.inputType?.startsWith('delete')) {
      pending.current = null
      return commit({ ...parts, [seg]: null })
    }
    const ch = (native.data ?? e.target.value).slice(-1)
    if (seg === 'period') {
      if (/[ap]/i.test(ch)) commit({ ...parts, period: ch.toLowerCase() === 'a' ? 'AM' : 'PM' })
    } else if (/\d/.test(ch)) typeDigit(seg, ch)
  }

  // Pasting a whole time ("14:30", "14h30", "09:15:00") fills every segment at once.
  const onPaste = (e: ClipboardEvent<HTMLDivElement>) => {
    const m = e.clipboardData.getData('text').trim().match(/^(\d{1,2})\s*[:hH.]\s*(\d{2})(?:\s*[:.]\s*(\d{2}))?/)
    if (!m || Number(m[1]) > 23 || Number(m[2]) > 59 || Number(m[3] ?? 0) > 59) return
    e.preventDefault()
    pending.current = null
    commit(parse(`${pad(Number(m[1]))}:${m[2]}${withSeconds ? `:${m[3] ?? '00'}` : ''}`, hourCycle))
  }

  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      pending.current = null
      setTouched(true)
    }
  }

  // Clicking the empty space of the field (the icon, the colons) focuses the first empty segment.
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || (e.target as HTMLElement).closest('input, button')) return
    e.preventDefault()
    const first = segments.find((s) => parts[s] === null) ?? segments[0]
    refs.current[first]?.focus()
  }

  const current = toValue(parts)
  const filled = segments.some((s) => parts[s] !== null)
  const missing = segments.filter((s) => parts[s] === null)
  const names: Record<Segment, string> = { hour: 'as horas', minute: 'os minutos', second: 'os segundos', period: 'AM ou PM' }
  const gridList =
    60 / minuteStep <= 4
      ? Array.from({ length: 60 / minuteStep }, (_, i) => pad(i * minuteStep)).join(', ').replace(/, (\d+)$/, ' ou $1')
      : `múltiplos de ${minuteStep}`
  const outside = current !== null && ((!!min && toMinutes(current) < toMinutes(min)) || (!!max && toMinutes(current) > toMinutes(max)))
  const message =
    error ||
    (outside
      ? min && max
        ? `Escolha um horário entre ${min} e ${max}.`
        : min
          ? `Escolha um horário a partir de ${min}.`
          : `Escolha um horário até ${max}.`
      : current !== null && minuteStep > 1 && (parts.minute ?? 0) % minuteStep !== 0
        ? `Os minutos vão de ${minuteStep} em ${minuteStep}: use ${gridList}.`
        : touched && filled && current === null
          ? `Falta preencher ${missing.map((s) => names[s]).join(' e ')}.`
          : touched && required && !filled
            ? 'Informe um horário.'
            : '')
  const msgId = message || hint ? `${id}-msg` : undefined

  const segmentLabel: Record<Segment, string> = { hour: 'Horas', minute: 'Minutos', second: 'Segundos', period: 'AM ou PM' }
  const valueText = (seg: Segment) => {
    const n = parts[seg]
    if (n === null) return 'vazio'
    if (seg === 'period') return String(n)
    return seg === 'hour' ? words(n as number, 'hora', 'horas') : seg === 'minute' ? words(n as number, 'minuto', 'minutos') : words(n as number, 'segundo', 'segundos')
  }

  return (
    <div onBlur={onBlur} className={cx('flex flex-col gap-1.5', className)}>
      <label id={`${id}-label`} htmlFor={`${id}-hour`} className="text-sm font-medium text-fg">
        {label}
        {required && (
          <span className="ml-0.5 text-fg-subtle" aria-hidden>
            *
          </span>
        )}
      </label>
      <div
        role="group"
        aria-labelledby={`${id}-label`}
        aria-describedby={msgId}
        onPointerDown={onPointerDown}
        onPaste={onPaste}
        className={cx(
          'flex h-control-md w-fit max-w-full cursor-text items-center rounded-md border bg-surface pr-1 pl-2.5 text-sm text-fg shadow-xs transition-[border-color,box-shadow] duration-150 pointer-coarse:text-base',
          message ? 'border-error focus-within:ring-3 focus-within:ring-error/20' : 'border-border-strong hover:border-fg-subtle/60 focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/20',
          disabled && 'pointer-events-none opacity-50',
        )}
      >
        <HugeiconsIcon icon={Clock01Icon} aria-hidden className="mr-2 size-4 shrink-0 text-fg-subtle" />
        {segments.map((seg, i) => {
          const n = parts[seg]
          const isPeriod = seg === 'period'
          const [lo, hi] = isPeriod ? [0, 1] : range(seg)
          return (
            <span key={seg} className="flex items-center">
              {i > 0 && (
                <span aria-hidden className={cx('text-fg-subtle', isPeriod ? 'w-1.5' : 'px-px')}>
                  {isPeriod ? '' : ':'}
                </span>
              )}
              <input
                ref={(el) => {
                  refs.current[seg] = el
                }}
                id={`${id}-${seg}`}
                role="spinbutton"
                aria-label={segmentLabel[seg]}
                aria-valuemin={isPeriod ? undefined : lo}
                aria-valuemax={isPeriod ? undefined : hi}
                aria-valuenow={isPeriod || n === null ? undefined : (n as number)}
                aria-valuetext={valueText(seg)}
                aria-invalid={!!message || undefined}
                inputMode={isPeriod ? 'text' : 'numeric'}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint={i === segments.length - 1 ? 'done' : 'next'}
                disabled={disabled}
                placeholder={isPeriod ? 'AM' : '--'}
                value={n === null ? '' : isPeriod ? String(n) : pad(n as number)}
                onChange={(e) => onChange(seg, e)}
                onKeyDown={(e) => onKeyDown(seg, e)}
                onFocus={(e) => {
                  pending.current = null
                  e.currentTarget.select()
                }}
                onMouseUp={(e) => e.preventDefault()}
                className={cx(
                  'h-6 rounded-sm bg-transparent text-center tabular-nums caret-transparent outline-none selection:bg-transparent',
                  'placeholder:text-fg-subtle focus:bg-primary focus:text-primary-fg focus:placeholder:text-primary-fg/70',
                  isPeriod ? 'w-8' : 'w-6',
                )}
              />
            </span>
          )
        })}
        {clearable && filled && !disabled && (
          <button
            type="button"
            aria-label={`Limpar ${label.toLowerCase()}`}
            onClick={() => {
              pending.current = null
              commit(empty)
              refs.current.hour?.focus()
            }}
            className="ml-1.5 grid size-6 shrink-0 place-items-center rounded-sm text-fg-subtle transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
          >
            <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" aria-hidden />
          </button>
        )}
        {!(clearable && filled && !disabled) && <span className="w-1.5" />}
      </div>
      {(message || hint) && (
        <p id={msgId} aria-live="polite" className={cx('flex items-start gap-1.5 text-xs', message ? 'text-error' : 'text-fg-subtle')}>
          {message && <HugeiconsIcon icon={AlertCircleIcon} className="mt-px size-3.5 shrink-0" aria-hidden />}
          {message || hint}
        </p>
      )}
      {name && <input type="hidden" name={name} value={current ?? ''} />}
    </div>
  )
}
