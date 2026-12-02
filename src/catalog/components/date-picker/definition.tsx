import { useState } from 'react'
import { defineComponent, options } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { Calendar, type DateRange } from './Calendar'
import { DatePicker } from './DatePicker'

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
        <DatePicker {...shared} mode="range" label="Período do relatório" value={range} onChange={setRange} presets={presets ? undefined : false} />
      ) : (
        <DatePicker {...shared} label="Data de vencimento" value={date} onChange={setDate} />
      )}
    </div>
  )
}

export const datePickerDefinition = defineComponent<DateDemoProps>({
  id: 'date-picker',
  name: 'Seletor de data',
  term: 'Date picker',
  description: 'Escolha de uma data ou de um período, num campo que abre um calendário ou num calendário fixo na página. Funciona todo pelo teclado, tem atalhos de período, limites de data e formato de acordo com o idioma.',
  category: 'date-pickers',
  tags: ['calendário', 'data', 'período', 'intervalo', 'atalhos', 'teclado', 'idioma', 'date picker'],
  addedAt: '2026-11-15T09:40:00Z',
  files: [
    { name: 'DatePicker.tsx', path: 'components/date-picker/DatePicker.tsx' },
    { name: 'Calendar.tsx', path: 'components/date-picker/Calendar.tsx' },
    { name: 'floating.ts', path: 'components/_shared/floating.ts' },
  ],
  reference: { label: 'WAI-ARIA APG: diálogo de seleção de data', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/' },
  defaultProps: { mode: 'range', display: 'field', weekStartsOn: 'sunday', locale: 'pt-BR', presets: true, noWeekends: false, futureOnly: false },
  controls: {
    mode: { type: 'segmented', label: 'Modo', options: [{ value: 'single', label: 'Uma data' }, { value: 'range', label: 'Período' }] },
    display: { type: 'segmented', label: 'Exibição', options: [{ value: 'field', label: 'Campo' }, { value: 'inline', label: 'Calendário fixo' }] },
    weekStartsOn: { type: 'segmented', label: 'Início da semana', options: options('sunday', 'monday') },
    locale: {
      type: 'select',
      label: 'Idioma',
      options: [
        { value: 'en-US', label: 'English (US)' },
        { value: 'pt-BR', label: 'Português (Brasil)' },
        { value: 'de-DE', label: 'Deutsch' },
        { value: 'ja-JP', label: '日本語' },
      ],
    },
    presets: { type: 'boolean', label: 'Atalhos de período' },
    noWeekends: { type: 'boolean', label: 'Bloquear fins de semana' },
    futureOnly: { type: 'boolean', label: 'Só datas futuras' },
  },
  variants: [
    { name: 'Período do relatório', props: {} },
    { name: 'Data de vencimento', props: { mode: 'single' } },
    { name: 'Período no calendário fixo', props: { display: 'inline' } },
    { name: 'Agendamento (dias úteis, só futuro)', props: { mode: 'single', display: 'inline', noWeekends: true, futureOnly: true, weekStartsOn: 'monday' } },
    { name: 'Em inglês (EUA)', props: { locale: 'en-US', weekStartsOn: 'sunday' } },
  ],
  layout: 'center',
  Preview: (props) => <DateDemo key={`${props.mode}-${props.display}`} {...props} />,
  usage: (p) =>
    (p.display === 'inline' ? `import { Calendar } from './Calendar'\n\n` : `import { DatePicker } from './DatePicker'\n\n`) +
    jsx(
      p.display === 'inline' ? 'Calendar' : 'DatePicker',
      {
        mode: p.mode === 'range' ? 'range' : undefined,
        label: p.display === 'inline' ? undefined : p.mode === 'range' ? 'Período do relatório' : 'Data de vencimento',
        value: { __raw: p.mode === 'range' ? 'range' : 'date' },
        onChange: { __raw: p.mode === 'range' ? 'setRange' : 'setDate' },
        weekStartsOn: p.weekStartsOn === 'monday' ? 1 : undefined,
        locale: p.locale === 'pt-BR' ? undefined : p.locale,
        presets: p.mode === 'range' && !p.presets && p.display === 'field' ? false : undefined,
        isDisabled: p.noWeekends ? { __raw: 'isWeekend' } : undefined,
        min: p.futureOnly ? { __raw: 'today' } : undefined,
      },
      { multiline: true },
    ),
  a11y: [
    'O campo é um botão com aria-haspopup="dialog"; o calendário abre numa janela com nome e o foco vai para o dia escolhido (ou para hoje).',
    'Teclas no calendário: ← → mudam o dia, ↑ ↓ a semana, PageUp/PageDown o mês (com Shift, o ano), Home/End vão ao começo e ao fim da semana, Enter ou Espaço escolhem e Esc fecha e devolve o foco.',
    'Cada dia é lido por extenso (“sábado, 14 de novembro de 2026”); hoje tem aria-current="date" e os dias indisponíveis ficam desativados.',
    '“Hoje” é calculado só no navegador, então a versão gerada no servidor e a do navegador sempre coincidem.',
  ],
})
