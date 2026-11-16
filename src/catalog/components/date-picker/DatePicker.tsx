import { useId, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import { Calendar03Icon, Cancel01Icon } from '@hugeicons/core-free-icons'
import { portalTarget, useDismiss, useFloating } from '../_shared/floating'
import { addDays, addMonths, Calendar, startOfDay, type DateRange } from './Calendar'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface RangePreset {
  label: string
  range: (today: Date) => DateRange
}

/** Common reporting periods, relative to today. */
export const defaultPresets: RangePreset[] = [
  { label: 'Hoje', range: (t) => ({ start: t, end: t }) },
  { label: 'Últimos 7 dias', range: (t) => ({ start: addDays(t, -6), end: t }) },
  { label: 'Últimos 30 dias', range: (t) => ({ start: addDays(t, -29), end: t }) },
  { label: 'Este mês', range: (t) => ({ start: new Date(t.getFullYear(), t.getMonth(), 1), end: t }) },
  {
    label: 'Mês passado',
    range: (t) => {
      const first = addMonths(new Date(t.getFullYear(), t.getMonth(), 1), -1)
      return { start: first, end: new Date(first.getFullYear(), first.getMonth() + 1, 0) }
    },
  },
]

interface CommonProps {
  label: string
  placeholder?: string
  min?: Date
  max?: Date
  isDisabled?: (date: Date) => boolean
  weekStartsOn?: 0 | 1
  locale?: string
  /** Show a clear button when there is a value. */
  clearable?: boolean
  /** Hide the visible label (it stays the accessible name). */
  hideLabel?: boolean
  className?: string
}

export type DatePickerProps = CommonProps &
  (
    | { mode?: 'single'; value: Date | null; onChange: (date: Date | null) => void }
    | { mode: 'range'; value: DateRange | null; onChange: (range: DateRange | null) => void; presets?: RangePreset[] | false }
  )

/**
 * Field that opens a calendar in a popover. Range mode adds period presets;
 * the popover closes once a single date or both ends of a range are chosen,
 * returning focus to the field.
 */
export function DatePicker(props: DatePickerProps) {
  const { label, placeholder, min, max, isDisabled, weekStartsOn, locale = 'pt-BR', clearable = true, hideLabel, className } = props
  const [open, setOpen] = useState(false)
  const labelId = useId()
  const panelId = useId()
  const { anchorRef, floatingRef, style } = useFloating<HTMLButtonElement>(open, { side: 'bottom', align: 'start', offset: 6 })

  const close = () => {
    setOpen(false)
    anchorRef.current?.focus()
  }
  useDismiss(open, close, [anchorRef, floatingRef])

  const format = useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: 'short' }), [locale])
  const text =
    props.mode === 'range'
      ? props.value
        ? `${format.format(props.value.start)} – ${props.value.end ? format.format(props.value.end) : '…'}`
        : null
      : props.value
        ? format.format(props.value)
        : null

  const presets = props.mode === 'range' && props.presets !== false ? (props.presets ?? defaultPresets) : []
  const shared = { min, max, isDisabled, weekStartsOn, locale, autoFocus: true }
  const target = open ? portalTarget(anchorRef.current) : null

  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <span id={labelId} className={cx('text-sm font-medium text-fg', hideLabel && 'sr-only')}>
        {label}
      </span>
      <div className="relative">
        <button
          ref={anchorRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          aria-labelledby={`${labelId} ${labelId}-value`}
          onClick={() => setOpen(!open)}
          className={cx(
            'flex h-control-md w-full items-center gap-2 rounded-md border border-border-strong bg-background pr-9 pl-3 text-left text-sm transition-colors',
            'hover:border-fg-subtle focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none',
            open && 'border-ring ring-2 ring-ring/30',
          )}
        >
          <HugeiconsIcon icon={Calendar03Icon} className="size-4 shrink-0 text-fg-subtle" aria-hidden />
          <span id={`${labelId}-value`} className={cx('min-w-0 flex-1 truncate tabular-nums', text ? 'text-fg' : 'text-fg-subtle')}>
            {text ?? placeholder ?? (props.mode === 'range' ? 'Escolha um período' : 'Escolha uma data')}
          </span>
        </button>
        {clearable && props.value && (
          <button
            type="button"
            aria-label={`Limpar ${label}`}
            onClick={() => props.onChange(null)}
            className="absolute top-1/2 right-1.5 grid size-6 -translate-y-1/2 place-items-center rounded text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
          >
            <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" aria-hidden />
          </button>
        )}
      </div>

      {open &&
        target &&
        createPortal(
          <div
            ref={floatingRef}
            id={panelId}
            role="dialog"
            aria-label={label}
            style={style}
            className="z-50 flex max-w-[calc(100vw-1rem)] overflow-hidden rounded-xl border border-border-strong bg-surface-overlay shadow-lg max-sm:flex-col"
          >
            {presets.length > 0 && props.mode === 'range' && (
              <ul
                aria-label="Atalhos de período"
                className="flex w-36 shrink-0 flex-col gap-0.5 border-r border-border p-2 max-sm:w-auto max-sm:flex-row max-sm:overflow-x-auto max-sm:border-r-0 max-sm:border-b max-sm:[scrollbar-width:none] max-sm:[&_button]:whitespace-nowrap"
              >
                {presets.map((p) => (
                  <li key={p.label}>
                    <button
                      type="button"
                      onClick={() => {
                        props.onChange(p.range(startOfDay(new Date())))
                        close()
                      }}
                      className="w-full rounded-md px-2 py-1.5 text-left text-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {p.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="p-3">
              {props.mode === 'range' ? (
                <Calendar
                  {...shared}
                  mode="range"
                  value={props.value}
                  onChange={(r) => {
                    props.onChange(r)
                    if (r.end) close()
                  }}
                />
              ) : (
                <Calendar
                  {...shared}
                  value={props.value}
                  onChange={(d) => {
                    props.onChange(d)
                    close()
                  }}
                />
              )}
            </div>
          </div>,
          target,
        )}
    </div>
  )
}
