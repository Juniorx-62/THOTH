import { useState } from 'react'
import { defineComponent, options } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { Calendar, type DateRange } from './Calendar'
import { DatePicker } from './DatePicker'
import source from './DatePicker.tsx?raw'
import calendarSource from './Calendar.tsx?raw'
import floating from '../_shared/floating.ts?raw'

interface DateDemoProps {
  mode: 'single' | 'range'
  display: 'field' | 'inline'
  weekStartsOn: 'sunday' | 'monday'
  locale: string
  presets: boolean
  noWeekends: boolean
  futureOnly: boolean
}

const weekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6

function DateDemo({ mode, display, weekStartsOn, locale, presets, noWeekends, futureOnly }: DateDemoProps) {
  const [date, setDate] = useState<Date | null>(null)
  const [range, setRange] = useState<DateRange | null>(null)
  const shared = {
    weekStartsOn: weekStartsOn === 'monday' ? (1 as const) : (0 as const),
    locale,
    isDisabled: noWeekends ? weekend : undefined,
    // Computed on interaction only (client side), never during SSR.
    min: futureOnly ? new Date(new Date().setHours(0, 0, 0, 0)) : undefined,
  }

  if (display === 'inline') {
    return (
      <div className="rounded-xl border border-border bg-surface p-3">
        {mode === 'range' ? (
          <Calendar {...shared} mode="range" value={range} onChange={setRange} />
        ) : (
          <Calendar {...shared} value={date} onChange={setDate} />
        )}
      </div>
    )
  }
  return (
    <div className="w-[min(300px,100%)]">
      {mode === 'range' ? (
        <DatePicker {...shared} mode="range" label="Reporting period" value={range} onChange={setRange} presets={presets ? undefined : false} />
      ) : (
        <DatePicker {...shared} label="Due date" value={date} onChange={setDate} />
      )}
    </div>
  )
}

export const datePickerDefinition = defineComponent<DateDemoProps>({
  id: 'date-picker',
  name: 'Date Picker',
  description: 'Single dates and ranges from a field or inline calendar — full keyboard grid, range preview, period presets, min/max and locale-aware formatting.',
  category: 'date-pickers',
  tags: ['calendar', 'date range', 'period', 'presets', 'keyboard', 'i18n'],
  addedAt: '2026-11-15T09:40:00Z',
  files: [
    { name: 'DatePicker.tsx', source },
    { name: 'Calendar.tsx', source: calendarSource },
    { name: 'floating.ts', source: floating },
  ],
  reference: { label: 'WAI-ARIA APG — Date picker dialog', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/' },
  defaultProps: { mode: 'range', display: 'field', weekStartsOn: 'sunday', locale: 'en-US', presets: true, noWeekends: false, futureOnly: false },
  controls: {
    mode: { type: 'segmented', label: 'Mode', options: options('single', 'range') },
    display: { type: 'segmented', label: 'Display', options: options('field', 'inline') },
    weekStartsOn: { type: 'segmented', label: 'Week starts', options: options('sunday', 'monday') },
    locale: {
      type: 'select',
      label: 'Locale',
      options: [
        { value: 'en-US', label: 'English (US)' },
        { value: 'pt-BR', label: 'Português (Brasil)' },
        { value: 'de-DE', label: 'Deutsch' },
        { value: 'ja-JP', label: '日本語' },
      ],
    },
    presets: { type: 'boolean', label: 'Range presets' },
    noWeekends: { type: 'boolean', label: 'Disable weekends' },
    futureOnly: { type: 'boolean', label: 'Future dates only' },
  },
  variants: [
    { name: 'Reporting period', props: {} },
    { name: 'Due date', props: { mode: 'single' } },
    { name: 'Inline range', props: { display: 'inline' } },
    { name: 'Booking (weekdays, future)', props: { mode: 'single', display: 'inline', noWeekends: true, futureOnly: true, weekStartsOn: 'monday' } },
    { name: 'Português', props: { locale: 'pt-BR', weekStartsOn: 'sunday' } },
  ],
  layout: 'top',
  Preview: (props) => <DateDemo key={`${props.mode}-${props.display}`} {...props} />,
  usage: (p) =>
    `import { DatePicker } from './DatePicker'\n\n` +
    jsx(
      p.display === 'inline' ? 'Calendar' : 'DatePicker',
      {
        mode: p.mode === 'range' ? 'range' : undefined,
        label: p.display === 'inline' ? undefined : p.mode === 'range' ? 'Reporting period' : 'Due date',
        value: { __raw: p.mode === 'range' ? 'range' : 'date' },
        onChange: { __raw: p.mode === 'range' ? 'setRange' : 'setDate' },
        weekStartsOn: p.weekStartsOn === 'monday' ? 1 : undefined,
        locale: p.locale === 'en-US' ? undefined : p.locale,
        presets: p.mode === 'range' && !p.presets && p.display === 'field' ? false : undefined,
        isDisabled: p.noWeekends ? { __raw: 'isWeekend' } : undefined,
        min: p.futureOnly ? { __raw: 'today' } : undefined,
      },
      { multiline: true },
    ),
  a11y: [
    'The field is a button with aria-haspopup="dialog"; the calendar opens in a labelled dialog and focus moves to the selected (or current) day.',
    'Grid keys: ← → day, ↑ ↓ week, PageUp/PageDown month (Shift for year), Home/End week ends, Enter/Space select, Escape closes and returns focus.',
    'Each day is named in full (“Friday, November 14, 2026”); today has aria-current="date"; unavailable days are disabled.',
    '“Today” is resolved on the client only, so server and client renders always match.',
  ],
})
