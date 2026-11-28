import { useState } from 'react'
import { defineComponent, options } from '../../define'
import { DateWheelPicker, TimeWheelPicker, type WheelSize } from './WheelPicker'

interface WheelDemoProps {
  mode: 'date' | 'time' | 'both'
  size: WheelSize
  minuteStep: '1' | '5' | '15'
  disabled: boolean
}

const longDate = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

function WheelDemo({ mode, size, minuteStep, disabled }: WheelDemoProps) {
  const [date, setDate] = useState(() => new Date(1990, 5, 15))
  const [time, setTime] = useState('09:30')
  const withDate = mode !== 'time'
  const withTime = mode !== 'date'
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
        {withDate && <DateWheelPicker label="Data de nascimento" value={date} onValueChange={setDate} minYear={1920} maxYear={2026} size={size} disabled={disabled} />}
        {withTime && <TimeWheelPicker label="Horário" value={time} onValueChange={setTime} minuteStep={Number(minuteStep)} size={size} disabled={disabled} />}
      </div>
      <p aria-live="polite" className="text-center text-sm text-fg-muted">
        {withDate && <span className="text-fg">{longDate.format(date)}</span>}
        {withDate && withTime && ', às '}
        {withTime && <span className="text-fg">{time}</span>}
      </p>
    </div>
  )
}

export const wheelPickerDefinition = defineComponent<WheelDemoProps>({
  id: 'wheel-picker',
  name: 'Seletor em roda',
  term: 'Wheel picker',
  description:
    'Data e hora em rodas que giram, como no celular: arraste (a roda segue o impulso do dedo), use a roda do mouse, toque numa linha ou use o teclado. As linhas se curvam em 3D e somem nas bordas. Os dias acompanham o mês e os anos bissextos.',
  category: 'date-pickers',
  tags: ['data', 'hora', 'roda', 'rolagem', 'celular', 'iOS', 'nascimento', 'wheel picker', 'date picker'],
  addedAt: '2026-11-17T19:40:00Z',
  files: [{ name: 'WheelPicker.tsx', path: 'components/wheel-picker/WheelPicker.tsx' }],
  reference: { label: '21st.dev: Date Wheel Picker (@osiris-balonga)', url: 'https://21st.dev/@osiris-balonga/components/date-wheel-picker' },
  defaultProps: { mode: 'date', size: 'md', minuteStep: '5', disabled: false },
  controls: {
    mode: {
      type: 'segmented',
      label: 'Rodas',
      options: [
        { value: 'date', label: 'Data' },
        { value: 'time', label: 'Hora' },
        { value: 'both', label: 'Data e hora' },
      ],
    },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md', 'lg') },
    minuteStep: {
      type: 'segmented',
      label: 'Minutos de quanto em quanto',
      options: [
        { value: '1', label: '1 em 1' },
        { value: '5', label: '5 em 5' },
        { value: '15', label: '15 em 15' },
      ],
      description: 'Só na roda de hora',
    },
    disabled: { type: 'boolean', label: 'Desabilitado' },
  },
  variants: [
    { name: 'Data de nascimento', props: {} },
    { name: 'Horário', props: { mode: 'time' } },
    { name: 'Data e hora', props: { mode: 'both', size: 'sm' } },
    { name: 'Grande', props: { size: 'lg' } },
    { name: 'Desabilitado', props: { disabled: true } },
  ],
  Preview: WheelDemo,
  usage: (p) => {
    const date = `<DateWheelPicker label="Data de nascimento" value={data} onValueChange={setData} minYear={1920}${p.size !== 'md' ? ` size="${p.size}"` : ''}${p.disabled ? ' disabled' : ''} />`
    const time = `<TimeWheelPicker label="Horário" value={hora} onValueChange={setHora}${p.minuteStep !== '5' ? ` minuteStep={${p.minuteStep}}` : ''}${p.size !== 'md' ? ` size="${p.size}"` : ''}${p.disabled ? ' disabled' : ''} />`
    const imports = [p.mode !== 'time' && 'DateWheelPicker', p.mode !== 'date' && 'TimeWheelPicker'].filter(Boolean).join(', ')
    const state = [p.mode !== 'time' && "const [data, setData] = useState(new Date(1990, 5, 15))", p.mode !== 'date' && "const [hora, setHora] = useState('09:30')"].filter(Boolean).join('\n')
    const body = [p.mode !== 'time' && date, p.mode !== 'date' && time].filter(Boolean).join('\n')
    return `import { useState } from 'react'\nimport { ${imports} } from './WheelPicker'\n\n${state}\n\n${body}`
  },
  a11y: [
    'Cada roda é uma lista de opções (role="listbox") com nome ("Dia", "Mês", "Ano"…); a linha escolhida é a opção selecionada, anunciada por aria-activedescendant. As rodas ficam juntas num grupo com o nome do campo.',
    'Pelo teclado: Tab vai de roda em roda; setas sobem e descem uma linha, Page Up e Page Down andam cinco, Home e End vão para as pontas.',
    'Mouse e toque: arrastar com impulso, a roda do mouse (uma linha por clique; no trackpad, uma linha por altura de linha) e um toque numa linha. Nas pontas da roda, a rolagem passa para a página.',
    'Com name, o valor vai num campo escondido do formulário: AAAA-MM-DD na data e HH:MM na hora.',
    'Com movimento reduzido, a roda vai direto para a linha escolhida, sem o efeito de mola.',
  ],
})
