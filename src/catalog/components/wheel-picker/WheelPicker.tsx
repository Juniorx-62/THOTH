import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { animate, motion, useMotionValue, useReducedMotionConfig, useTransform, type MotionValue, type PanInfo } from 'motion/react'

export interface WheelOption {
  value: number
  label: string
}

export type WheelSize = 'sm' | 'md' | 'lg'

/** Row height and text size per size. */
const SIZES: Record<WheelSize, { row: number; text: string; gap: string }> = {
  sm: { row: 32, text: 'text-sm', gap: 'gap-2' },
  md: { row: 40, text: 'text-base', gap: 'gap-4' },
  lg: { row: 48, text: 'text-lg', gap: 'gap-6' },
}
/** Rows in view: the chosen one and two on each side. */
const VISIBLE = 5
/** The rows turn around an axis this far behind them, like the face of a cylinder. */
const DEPTH = 80

/** Reduced motion from the OS or from a surrounding <MotionConfig reducedMotion="always">. */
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

function WheelRow({ option, index, y, row, center, selected, id }: {
  option: WheelOption
  index: number
  y: MotionValue<number>
  row: number
  center: number
  selected: boolean
  id: string
}) {
  // Where this row sits in the window: `center` is the middle slot.
  const at = useTransform(y, (v) => index * row + v + center)
  const span = row * VISIBLE
  const rotateX = useTransform(at, [0, center, span], [45, 0, -45])
  const scale = useTransform(at, [0, center, span], [0.8, 1, 0.8])
  const opacity = useTransform(at, [0, center * 0.5, center, center * 1.5, span], [0.3, 0.6, 1, 0.6, 0.3])
  return (
    <motion.div
      id={id}
      role="option"
      aria-selected={selected}
      className="flex items-center justify-center select-none"
      style={{ height: row, rotateX, scale, opacity, transformStyle: 'preserve-3d', transformOrigin: `center center -${DEPTH}px` }}
    >
      <span className={`font-medium tabular-nums transition-colors ${selected ? 'text-fg' : 'text-fg-muted'}`}>{option.label}</span>
    </motion.div>
  )
}

export interface WheelColumnProps {
  options: WheelOption[]
  value: number
  onValueChange: (value: number) => void
  /** Accessible name of the column ("Dia", "Mês"…). */
  label: string
  size?: WheelSize
  disabled?: boolean
  className?: string
}

/**
 * One wheel: drag it (it keeps the flick's speed for a moment), scroll it,
 * click a row or use the keyboard (arrows, Page Up/Down five at a time, Home,
 * End). It is a listbox whose selected option follows the wheel.
 */
export function WheelColumn({ options, value, onValueChange, label, size = 'md', disabled = false, className = '' }: WheelColumnProps) {
  const still = usePrefersReducedMotion()
  const uid = useId()
  const box = useRef<HTMLDivElement>(null)
  const { row } = SIZES[size]
  const center = Math.floor(VISIBLE / 2) * row
  const index = Math.max(0, options.findIndex((o) => o.value === value))
  const y = useMotionValue(-index * row)
  const latest = useRef({ index, options, onValueChange, disabled })
  useEffect(() => {
    latest.current = { index, options, onValueChange, disabled }
  })

  const settle = (to: number) => {
    if (still) y.set(-to * row)
    else animate(y, -to * row, { type: 'spring', stiffness: 300, damping: 30 })
  }
  useEffect(() => {
    settle(index)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, row, still])

  const pick = (to: number) => {
    const next = Math.max(0, Math.min(options.length - 1, to))
    if (next !== index) onValueChange(options[next].value)
    else settle(index)
  }

  // A flick carries on a little: the row it lands on is where it would be in 0.2 s.
  const onDragEnd = (_: unknown, info: PanInfo) => pick(Math.round(-(y.get() + info.velocity.y * 0.2) / row))

  // The rows turn away from their slots (the neighbours sit further out), so a click
  // picks the row drawn nearest to the pointer. The click that ends a drag is ignored.
  const dragged = useRef(false)
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if (disabled || dragged.current) return
    const rows = e.currentTarget.querySelectorAll<HTMLElement>('[role=option]')
    let best = -1
    let distance = Infinity
    for (let i = Math.max(0, index - 3); i <= Math.min(rows.length - 1, index + 3); i++) {
      const r = rows[i].getBoundingClientRect()
      const d = Math.abs(r.top + r.height / 2 - e.clientY)
      if (d < distance) {
        distance = d
        best = i
      }
    }
    if (best >= 0) pick(best)
  }

  useEffect(() => {
    const el = box.current
    if (!el) return
    let acc = 0
    let last = 0
    const onWheel = (e: WheelEvent) => {
      const { disabled: off, index: at, options: all, onValueChange: change } = latest.current
      if (off) return
      const dir = Math.sign(e.deltaY)
      // At either end, let the page scroll on.
      if (!dir || (dir < 0 && at === 0) || (dir > 0 && at === all.length - 1)) return
      e.preventDefault()
      const now = performance.now()
      if (now - last > 250) acc = 0
      last = now
      // A mouse wheel notch moves one row; a trackpad moves one row per row of travel.
      let steps = 0
      if (e.deltaMode !== 0 || Math.abs(e.deltaY) >= 50) steps = dir
      else {
        acc += e.deltaY
        steps = Math.trunc(acc / row)
        acc -= steps * row
      }
      if (!steps) return
      const next = Math.max(0, Math.min(all.length - 1, at + steps))
      if (next !== at) change(all[next].value)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [row])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = options.length - 1
    const to =
      e.key === 'ArrowUp' ? index - 1
      : e.key === 'ArrowDown' ? index + 1
      : e.key === 'PageUp' ? index - 5
      : e.key === 'PageDown' ? index + 5
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : null
    if (to === null) return
    e.preventDefault()
    pick(to)
  }

  return (
    <div
      ref={box}
      role="listbox"
      aria-label={label}
      aria-activedescendant={`${uid}-${index}`}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={disabled ? undefined : onKeyDown}
      className={`relative rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring ${className}`}
      style={{ height: row * VISIBLE }}
    >
      {/* Rows fade out towards the edges, whatever the background behind the picker. */}
      <div
        onPointerDown={() => (dragged.current = false)}
        onClick={onClick}
        className="size-full overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_40%,black_60%,transparent)]"
      >
        <motion.div
          drag={disabled ? false : 'y'}
          dragConstraints={{ top: -(options.length - 1) * row, bottom: 0 }}
          dragElastic={0.1}
          dragMomentum={false}
          onDragStart={() => (dragged.current = true)}
          onDragEnd={onDragEnd}
          className={disabled ? '' : 'cursor-grab touch-none active:cursor-grabbing'}
          style={{ y, paddingTop: center, paddingBottom: center }}
        >
          {options.map((option, i) => (
            <WheelRow
              key={option.value}
              option={option}
              index={i}
              y={y}
              row={row}
              center={center}
              selected={i === index}
              id={`${uid}-${i}`}
            />
          ))}
        </motion.div>
      </div>
    </div>
  )
}

/** The columns side by side, in 3D, over one band that marks the chosen row. */
function WheelGroup({ label, size, disabled, className, children }: { label: string; size: WheelSize; disabled: boolean; className: string; children: ReactNode }) {
  const { row, text, gap } = SIZES[size]
  return (
    <div
      role="group"
      aria-label={label}
      className={`relative flex items-center justify-center ${gap} ${text} ${disabled ? 'pointer-events-none opacity-50' : ''} ${className}`}
      style={{ perspective: '1000px' }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-lg border-y border-border bg-muted/40" style={{ height: row }} />
      {children}
    </div>
  )
}

const daysIn = (year: number, month: number) => new Date(year, month + 1, 0).getDate()
const pad = (n: number) => String(n).padStart(2, '0')

export interface DateWheelPickerProps {
  value?: Date
  defaultValue?: Date
  onValueChange?: (date: Date) => void
  /** Oldest year in the year wheel. */
  minYear?: number
  /** Newest year (the year wheel starts here). */
  maxYear?: number
  /** Language of the month names. */
  locale?: string
  size?: WheelSize
  disabled?: boolean
  /** Accessible name of the whole picker. */
  label?: string
  /** Sends the date in forms as YYYY-MM-DD under this name. */
  name?: string
  className?: string
}

/** Day, month and year on three wheels, like the date picker of a phone. Days follow the month (and leap years). */
export function DateWheelPicker({
  value,
  defaultValue,
  onValueChange,
  minYear = 1920,
  maxYear = new Date().getFullYear(),
  locale = 'pt-BR',
  size = 'md',
  disabled = false,
  label = 'Data',
  name,
  className = '',
}: DateWheelPickerProps) {
  const [inner, setInner] = useState(() => defaultValue ?? new Date(maxYear, 0, 1))
  const date = value ?? inner
  const day = date.getDate()
  const month = date.getMonth()
  const year = date.getFullYear()

  const months = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { month: 'long' })
    return Array.from({ length: 12 }, (_, m) => ({ value: m, label: fmt.format(new Date(2000, m, 1)) }))
  }, [locale])
  const years = useMemo(() => Array.from({ length: maxYear - minYear + 1 }, (_, i) => ({ value: maxYear - i, label: String(maxYear - i) })), [minYear, maxYear])
  const days = useMemo(() => Array.from({ length: daysIn(year, month) }, (_, i) => ({ value: i + 1, label: String(i + 1) })), [year, month])

  const set = (next: { day?: number; month?: number; year?: number }) => {
    const y = next.year ?? year
    const m = next.month ?? month
    const d = Math.min(next.day ?? day, daysIn(y, m))
    const result = new Date(y, m, d)
    if (value === undefined) setInner(result)
    onValueChange?.(result)
  }

  return (
    <WheelGroup label={label} size={size} disabled={disabled} className={className}>
      <WheelColumn label="Dia" options={days} value={day} onValueChange={(d) => set({ day: d })} size={size} disabled={disabled} className="w-16" />
      <WheelColumn label="Mês" options={months} value={month} onValueChange={(m) => set({ month: m })} size={size} disabled={disabled} className="w-28" />
      <WheelColumn label="Ano" options={years} value={year} onValueChange={(y) => set({ year: y })} size={size} disabled={disabled} className="w-20" />
      {name && <input type="hidden" name={name} value={`${year}-${pad(month + 1)}-${pad(day)}`} />}
    </WheelGroup>
  )
}

export interface TimeWheelPickerProps {
  /** "HH:MM", 24 hours. */
  value?: string
  defaultValue?: string
  onValueChange?: (time: string) => void
  /** Minutes between rows of the minute wheel. */
  minuteStep?: number
  size?: WheelSize
  disabled?: boolean
  label?: string
  /** Sends the time in forms as HH:MM under this name. */
  name?: string
  className?: string
}

/** Hours and minutes on two wheels (24 hours); the minutes can jump 5 by 5, 15 by 15… */
export function TimeWheelPicker({
  value,
  defaultValue = '09:00',
  onValueChange,
  minuteStep = 5,
  size = 'md',
  disabled = false,
  label = 'Horário',
  name,
  className = '',
}: TimeWheelPickerProps) {
  const [inner, setInner] = useState(defaultValue)
  const time = value ?? inner
  const [h, m] = time.split(':').map(Number)
  const minute = Math.round(m / minuteStep) * minuteStep
  const hours = useMemo(() => Array.from({ length: 24 }, (_, i) => ({ value: i, label: pad(i) })), [])
  const minutes = useMemo(() => Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => ({ value: i * minuteStep, label: pad(i * minuteStep) })), [minuteStep])

  const set = (next: { h?: number; m?: number }) => {
    const result = `${pad(next.h ?? h)}:${pad(next.m ?? minute)}`
    if (value === undefined) setInner(result)
    onValueChange?.(result)
  }

  return (
    <WheelGroup label={label} size={size} disabled={disabled} className={className}>
      <WheelColumn label="Horas" options={hours} value={h} onValueChange={(v) => set({ h: v })} size={size} disabled={disabled} className="w-16" />
      <span aria-hidden className="font-medium text-fg-muted">
        :
      </span>
      <WheelColumn label="Minutos" options={minutes} value={minute} onValueChange={(v) => set({ m: v })} size={size} disabled={disabled} className="w-16" />
      {name && <input type="hidden" name={name} value={`${pad(h)}:${pad(minute)}`} />}
    </WheelGroup>
  )
}
