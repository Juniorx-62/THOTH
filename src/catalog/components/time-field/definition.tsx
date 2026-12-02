import { defineComponent, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { TimeField } from './TimeField'

interface TimeDemoProps {
  value: string
  hourCycle: '24' | '12'
  minuteStep: '1' | '5' | '15' | '30'
  withSeconds: boolean
  limits: boolean
  required: boolean
  disabled: boolean
}

function TimeDemo({ value, hourCycle, minuteStep, withSeconds, limits, required, disabled }: TimeDemoProps) {
  const [time, setTime] = useSyncedState<string | null>(value || null)
  return (
    <div className="flex w-fit min-w-[min(260px,100%)] max-w-full flex-col gap-3">
      <TimeField
        label="Horário de chegada"
        value={time}
        onValueChange={setTime}
        hourCycle={hourCycle === '12' ? 12 : 24}
        minuteStep={Number(minuteStep)}
        withSeconds={withSeconds}
        min={limits ? '08:00' : undefined}
        max={limits ? '18:00' : undefined}
        hint={limits ? 'Recebemos das 08:00 às 18:00.' : 'Digite os números ou use as setas ↑ e ↓.'}
        required={required}
        disabled={disabled}
      />
      <p className="text-xs text-fg-subtle">
        Valor entregue: <code className="font-mono text-fg">{time ?? 'null'}</code>
      </p>
    </div>
  )
}

export const timeFieldDefinition = defineComponent<TimeDemoProps>({
  id: 'time-field',
  name: 'Campo de hora',
  term: 'Time field',
  description:
    'Campo de horário dividido em horas e minutos (e segundos, se quiser): cada parte muda com as setas ↑ e ↓ ou com os números digitados. Usa o relógio de 24 horas, aceita horário mínimo e máximo e pode andar de 15 em 15 minutos.',
  category: 'date-pickers',
  tags: ['hora', 'horário', 'relógio', 'agendamento', 'minutos', 'teclado', 'time field', 'time picker'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'TimeField.tsx', path: 'components/time-field/TimeField.tsx' }],
  reference: { label: 'React Aria: TimeField', url: 'https://react-aria.adobe.com/TimeField' },
  defaultProps: { value: '09:30', hourCycle: '24', minuteStep: '1', withSeconds: false, limits: false, required: false, disabled: false },
  controls: {
    value: { type: 'text', label: 'Horário inicial', placeholder: 'HH:MM' },
    hourCycle: {
      type: 'segmented',
      label: 'Relógio',
      options: [
        { value: '24', label: '24 horas' },
        { value: '12', label: '12 horas (AM/PM)' },
      ],
    },
    minuteStep: {
      type: 'select',
      label: 'Intervalo dos minutos',
      options: [
        { value: '1', label: 'De 1 em 1' },
        { value: '5', label: 'De 5 em 5' },
        { value: '15', label: 'De 15 em 15' },
        { value: '30', label: 'De 30 em 30' },
      ],
    },
    withSeconds: { type: 'boolean', label: 'Segundos' },
    limits: { type: 'boolean', label: 'Só das 08:00 às 18:00' },
    required: { type: 'boolean', label: 'Obrigatório' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Horário de chegada', props: {} },
    { name: 'De 15 em 15 minutos', props: { minuteStep: '15', limits: true, value: '09:00' } },
    { name: 'Com segundos', props: { withSeconds: true, value: '14:30:15' } },
    { name: 'Relógio de 12 horas', props: { hourCycle: '12', value: '14:30' } },
  ],
  states: [
    { name: 'Vazio', props: { value: '' } },
    { name: 'Preenchido', props: {} },
    { name: 'Fora do horário', props: { limits: true, value: '19:30' } },
    { name: 'Desativado', props: { disabled: true } },
  ],
  Preview: (props) => <TimeDemo key={`${props.hourCycle}-${props.withSeconds}`} {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { TimeField } from './TimeField'\n\n` +
    `const [hora, setHora] = useState<string | null>(${p.value ? `'${p.value}'` : 'null'})\n\n` +
    jsx(
      'TimeField',
      {
        label: 'Horário de chegada',
        value: raw('hora'),
        onValueChange: raw('setHora'),
        hourCycle: p.hourCycle === '12' ? 12 : undefined,
        minuteStep: p.minuteStep === '1' ? undefined : Number(p.minuteStep),
        withSeconds: p.withSeconds,
        min: p.limits ? '08:00' : undefined,
        max: p.limits ? '18:00' : undefined,
        required: p.required,
        disabled: p.disabled,
      },
      { multiline: true },
    ),
  a11y: [
    'O campo é um grupo com nome; horas, minutos e segundos são controles giratórios (role="spinbutton") separados, cada um uma parada do Tab, e o valor é lido por extenso (“14 horas”, “30 minutos”).',
    '↑ e ↓ mudam a parte em foco (os minutos andam no intervalo escolhido), Home e End vão ao menor e ao maior valor, e ← → passam de uma parte para a outra.',
    'Digitar números preenche a parte e pula para a próxima; Backspace apaga e, com a parte vazia, volta para a anterior. Colar um horário inteiro (“14:30” ou “14h30”) preenche tudo de uma vez. No celular, abre o teclado numérico.',
    'Fora do horário permitido ou do intervalo dos minutos, uma mensagem diz o que fazer; ela fica ligada ao grupo e é anunciada sem interromper.',
    'O valor entregue fica sempre no formato de 24 horas (“14:30”), mesmo com o relógio de 12 horas, e vai junto com o formulário quando há name.',
  ],
})
