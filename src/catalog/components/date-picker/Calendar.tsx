import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/* ---------------------------------------------------------------------- */
/* Date helpers — local calendar days, no time-of-day                      */
/* ---------------------------------------------------------------------- */

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate()
/** Same day number in the target month, clamped (Jan 31 + 1 month → Feb 28/29). */
export function addMonths(d: Date, n: number) {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1)
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), daysInMonth(target.getFullYear(), target.getMonth())))
}
export const sameDay = (a?: Date | null, b?: Date | null) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
const sameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
const compare = (a: Date, b: Date) => startOfDay(a).getTime() - startOfDay(b).getTime()
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`

/** "Today" is only known on the client — rendering it on the server would mismatch at hydration. */
export function useToday() {
  const [today, setToday] = useState<Date | null>(null)
  useEffect(() => setToday(startOfDay(new Date())), [])
  return today
}

/* ---------------------------------------------------------------------- */
/* Calendar                                                                */
/* ---------------------------------------------------------------------- */

export interface DateRange {
  start: Date
  /** null while the second date is still being picked. */
  end: Date | null
}

interface CommonProps {
  min?: Date
  max?: Date
  /** Extra rule for unavailable days (weekends, holidays…). */
  isDisabled?: (date: Date) => boolean
  /** 0 = Sunday, 1 = Monday. */
  weekStartsOn?: 0 | 1
  locale?: string
  /** Month shown first when there is no value. */
  defaultMonth?: Date
  /** Move keyboard focus into the grid on mount (used inside popovers). */
  autoFocus?: boolean
  className?: string
}

export type CalendarProps = CommonProps &
  (
    | { mode?: 'single'; value: Date | null; onChange: (date: Date) => void }
    | { mode: 'range'; value: DateRange | null; onChange: (range: DateRange) => void }
  )

/**
 * Month grid with full keyboard support: arrows move by day/week,
 * PageUp/PageDown by month (Shift for year), Home/End to the week's ends,
 * Enter or Space selects. Ranges preview under the pointer while picking.
 */
export function Calendar(props: CalendarProps) {
  const { min, max, isDisabled, weekStartsOn = 0, locale = 'pt-BR', defaultMonth, autoFocus, className } = props
  const today = useToday()
  const selected = props.mode === 'range' ? props.value?.start : props.value
  const [month, setMonth] = useState<Date | null>(() => (selected ?? defaultMonth ?? null))
  const [focused, setFocused] = useState<Date | null>(() => selected ?? defaultMonth ?? null)
  const [hover, setHover] = useState<Date | null>(null)
  const gridRef = useRef<HTMLTableElement>(null)
  const keyboard = useRef(!!autoFocus)

  // No value and no default: open on today's month once it is known.
  useEffect(() => {
    if (!month && today) {
      setMonth(today)
      setFocused(today)
    }
  }, [month, today])

  useEffect(() => {
    if (!keyboard.current || !focused) return
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${dayKey(focused)}"]`)?.focus()
  }, [focused, month])

  const fmt = useMemo(
    () => ({
      caption: new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }),
      weekdayShort: new Intl.DateTimeFormat(locale, { weekday: 'short' }),
      weekdayLong: new Intl.DateTimeFormat(locale, { weekday: 'long' }),
      full: new Intl.DateTimeFormat(locale, { dateStyle: 'full' }),
    }),
    [locale],
  )

  const unavailable = (d: Date) => (min && compare(d, min) < 0) || (max && compare(d, max) > 0) || !!isDisabled?.(d)

  if (!month) {
    // Same footprint as the real grid, so nothing shifts once it appears.
    return <div aria-busy className={cx('h-[18.5rem] w-[17.5rem]', className)} />
  }

  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const offset = (first.getDay() - weekStartsOn + 7) % 7
  const gridStart = addDays(first, -offset)
  const weeks = Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(gridStart, w * 7 + d)))
  // A fixed Sunday (2023-01-01) gives weekday names in any locale.
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2023, 0, 1 + ((i + weekStartsOn) % 7)))

  const range = props.mode === 'range' ? props.value : null
  const rangeEnd = range ? (range.end ?? (hover && compare(hover, range.start) >= 0 ? hover : null)) : null

  const select = (d: Date) => {
    if (unavailable(d)) return
    if (!sameMonth(d, month)) setMonth(d)
    setFocused(d)
    if (props.mode === 'range') {
      const r = props.value
      if (!r || r.end || compare(d, r.start) < 0) props.onChange({ start: d, end: null })
      else props.onChange({ start: r.start, end: d })
    } else {
      props.onChange(d)
    }
  }

  const moveFocus = (d: Date) => {
    keyboard.current = true
    setFocused(d)
    if (!sameMonth(d, month)) setMonth(d)
  }

  const onKeyDown = (e: KeyboardEvent, d: Date) => {
    const dow = (d.getDay() - weekStartsOn + 7) % 7
    const map: Record<string, () => Date> = {
      ArrowLeft: () => addDays(d, -1),
      ArrowRight: () => addDays(d, 1),
      ArrowUp: () => addDays(d, -7),
      ArrowDown: () => addDays(d, 7),
      Home: () => addDays(d, -dow),
      End: () => addDays(d, 6 - dow),
      PageUp: () => addMonths(d, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(d, e.shiftKey ? 12 : 1),
    }
    if (map[e.key]) {
      e.preventDefault()
      moveFocus(map[e.key]())
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      select(d)
    }
  }

  // Month buttons keep focus where it is (on the button) for repeated clicks.
  const shiftMonth = (n: number) => {
    keyboard.current = false
    setMonth(addMonths(month, n))
    setFocused((f) => addMonths(f ?? month, n))
  }

  const navButton =
    'grid size-7 place-items-center rounded-md text-fg-muted transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring'

  return (
    <div className={cx('w-[17.5rem] select-none', className)}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <button type="button" aria-label="Mês anterior" className={navButton} onClick={() => shiftMonth(-1)}>
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" aria-hidden />
        </button>
        <h2 aria-live="polite" className="text-sm font-medium text-fg first-letter:uppercase">
          {fmt.caption.format(month)}
        </h2>
        <button type="button" aria-label="Próximo mês" className={navButton} onClick={() => shiftMonth(1)}>
          <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" aria-hidden />
        </button>
      </div>
      <table ref={gridRef} role="grid" aria-label={fmt.caption.format(month)} className="w-full border-collapse" onPointerLeave={() => setHover(null)}>
        <thead>
          <tr>
            {weekdays.map((w) => (
              <th key={w.getDay()} scope="col" abbr={fmt.weekdayLong.format(w)} className="h-8 text-2xs font-medium text-fg-subtle">
                {fmt.weekdayShort.format(w).slice(0, 3)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={dayKey(week[0])}>
              {week.map((d) => {
                const outside = !sameMonth(d, month)
                const disabled = unavailable(d)
                const isToday = sameDay(d, today)
                const isStart = range ? sameDay(d, range.start) : sameDay(d, selected)
                const isEnd = !!rangeEnd && sameDay(d, rangeEnd)
                const inRange = !!range && !!rangeEnd && compare(d, range.start) > 0 && compare(d, rangeEnd) < 0
                const isSelected = isStart || isEnd
                const tabbable = focused ? sameDay(d, focused) : false
                return (
                  <td
                    key={dayKey(d)}
                    role="gridcell"
                    aria-selected={isSelected || inRange || undefined}
                    className={cx(
                      'p-0 text-center',
                      inRange && 'bg-primary/12',
                      range && isStart && rangeEnd && !sameDay(range.start, rangeEnd) && 'rounded-l-md bg-primary/12',
                      range && isEnd && !sameDay(range.start, rangeEnd) && 'rounded-r-md bg-primary/12',
                    )}
                  >
                    <button
                      type="button"
                      data-day={dayKey(d)}
                      tabIndex={tabbable ? 0 : -1}
                      disabled={disabled}
                      aria-label={fmt.full.format(d)}
                      aria-current={isToday ? 'date' : undefined}
                      onClick={() => select(d)}
                      onKeyDown={(e) => onKeyDown(e, d)}
                      onPointerEnter={() => setHover(d)}
                      onFocus={() => setFocused(d)}
                      className={cx(
                        'relative mx-auto grid size-9 place-items-center rounded-md text-sm tabular-nums transition-colors',
                        'focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring disabled:cursor-not-allowed disabled:text-fg-disabled disabled:line-through',
                        isSelected
                          ? 'bg-primary font-medium text-primary-fg'
                          : cx(outside ? 'text-fg-subtle' : 'text-fg', !disabled && 'hover:bg-muted'),
                        isToday && !isSelected && 'font-semibold text-primary-emphasis',
                      )}
                    >
                      {d.getDate()}
                      {isToday && <span aria-hidden className={cx('absolute bottom-1 size-1 rounded-full', isSelected ? 'bg-primary-fg' : 'bg-primary')} />}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
