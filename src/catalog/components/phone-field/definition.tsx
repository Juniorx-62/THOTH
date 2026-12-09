import { useState } from 'react'
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { PhoneField, defaultCountries, isValidPhone, parsePhone } from './PhoneField'

interface PhoneDemoProps {
  label: string
  hint: string
  country: string
  value: string
  size: 'sm' | 'md' | 'lg'
  showCountrySelect: boolean
  validate: boolean
  showValues: boolean
  required: boolean
  disabled: boolean
}

function PhoneDemo({ label, hint, country, value, size, showCountrySelect, validate, showValues, required, disabled }: PhoneDemoProps) {
  const [current, setCurrent] = useSyncedState(value)
  const [touched, setTouched] = useState(validate && value !== '')
  const parsed = parsePhone(current, defaultCountries, defaultCountries.find((c) => c.code === country) ?? defaultCountries[0])
  const complete = isValidPhone(parsed.digits, parsed.country)
  const error = !validate || !touched ? undefined : current === '' ? (required ? 'Digite o número de celular.' : undefined) : !complete ? 'Número incompleto. Confira o DDD e todos os dígitos.' : undefined

  return (
    <div className="flex w-[min(340px,100%)] flex-col gap-4">
      <PhoneField
        label={label}
        hint={hint || undefined}
        defaultCountry={country}
        value={current}
        onValueChange={(next) => setCurrent(next)}
        onBlur={() => setTouched(true)}
        error={error}
        size={size}
        showCountrySelect={showCountrySelect}
        required={required}
        disabled={disabled}
      />
      {showValues && (
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 rounded-lg border border-border bg-background-subtle px-3 py-2 text-xs">
          <dt className="text-fg-subtle">Valor entregue</dt>
          <dd className="truncate font-mono text-fg">{current || '(vazio)'}</dd>
          <dt className="text-fg-subtle">País</dt>
          <dd className="truncate text-fg">{parsed.country.name}</dd>
          <dt className="text-fg-subtle">Completo</dt>
          <dd className="text-fg">{complete && current ? 'Sim' : 'Não'}</dd>
        </dl>
      )}
    </div>
  )
}

export const phoneFieldDefinition = defineComponent<PhoneDemoProps>({
  id: 'phone-field',
  name: 'Campo de telefone',
  term: 'Phone input',
  description:
    'Campo de telefone com país: formata no padrão de cada país enquanto você digita e entrega o número no formato internacional (+55…), pronto para SMS e WhatsApp.',
  category: 'inputs',
  tags: ['telefone', 'celular', 'WhatsApp', 'país', 'DDI', 'DDD', 'internacional', 'E.164', 'phone input', 'phone number', 'tel'],
  addedAt: '2026-12-07T15:10:00Z',
  files: [
    { name: 'PhoneField.tsx', path: 'components/phone-field/PhoneField.tsx' },
    { name: 'floating.ts', path: 'components/_shared/floating.ts' },
    { name: 'focus.ts', path: 'components/_shared/focus.ts' },
  ],
  reference: { label: 'ITU-T E.164: formato internacional de números de telefone', url: 'https://www.itu.int/rec/T-REC-E.164/' },
  defaultProps: {
    label: 'Celular',
    hint: 'Usamos só para confirmar o pedido por SMS.',
    country: 'BR',
    value: '+5511987654321',
    size: 'md',
    showCountrySelect: true,
    validate: true,
    showValues: true,
    required: false,
    disabled: false,
  },
  controls: {
    label: { type: 'text', label: 'Rótulo' },
    hint: { type: 'text', label: 'Dica', placeholder: 'Deixe vazio para esconder' },
    country: { type: 'select', label: 'País inicial', options: defaultCountries.map((c) => ({ value: c.code, label: `${c.name} (+${c.dial})` })) },
    value: { type: 'text', label: 'Valor inicial', placeholder: '+5511987654321', description: 'No formato internacional; o país sai do código' },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md', 'lg') },
    showCountrySelect: { type: 'boolean', label: 'Escolher o país', description: 'Desligado, o campo fica preso ao país inicial' },
    validate: { type: 'boolean', label: 'Validar ao sair do campo' },
    showValues: { type: 'boolean', label: 'Mostrar o valor entregue' },
    required: { type: 'boolean', label: 'Obrigatório' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Celular no Brasil', props: {} },
    { name: 'Portugal', props: { country: 'PT', value: '+351912345678', label: 'Telemóvel', hint: '' } },
    { name: 'Só Brasil', description: 'Sem a escolha do país, para cadastros nacionais', props: { showCountrySelect: false, value: '' } },
    { name: 'Pequeno', props: { size: 'sm', showValues: false } },
  ],
  states: [
    { name: 'Vazio', props: { value: '' } },
    { name: 'Incompleto', props: { value: '+55119876' } },
    { name: 'Fixo', props: { value: '+551133224455', label: 'Telefone fixo' } },
    { name: 'Desativado', props: { disabled: true } },
  ],
  layout: 'center',
  Preview: (props) => <PhoneDemo key={`${props.country}|${props.validate}`} {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { PhoneField } from './PhoneField'\n\n` +
    `const [telefone, setTelefone] = useState('${p.value}')\n\n` +
    jsx(
      'PhoneField',
      {
        label: p.label,
        hint: p.hint || undefined,
        defaultCountry: p.country,
        value: raw('telefone'),
        onValueChange: raw('setTelefone'),
        size: p.size,
        showCountrySelect: p.showCountrySelect,
        required: p.required,
        disabled: p.disabled,
        name: 'telefone',
      },
      { defaults: { defaultCountry: 'BR', size: 'md', showCountrySelect: true, required: false, disabled: false }, multiline: true },
    ),
  a11y: [
    'O rótulo é ligado ao campo de número, e o botão do país diz em voz alta qual está escolhido ("País: Brasil, +55"). Os dois ficam num grupo com o nome do rótulo.',
    'O botão do país abre uma lista com busca: as setas andam pelos países, Enter escolhe e devolve o foco ao número, e Esc fecha e volta para o botão. No celular, a lista recebe o foco no lugar da busca, para o teclado virtual não cobri-la.',
    'O campo é do tipo telefone (type="tel"), então o celular mostra o teclado numérico, e o preenchimento automático do navegador funciona.',
    'Editar no meio não joga o cursor para o fim, e Backspace sobre parênteses, espaços ou traços apaga o número anterior. Colar "+351 912 345 678" ou digitar "+351" troca o país sozinho.',
    'O erro aparece com ícone e texto, marca o campo com aria-invalid e é anunciado sem interromper (aria-live="polite"). Com name, o formulário envia o número no formato internacional.',
    'A lista abre com uma escala curta, que some com movimento reduzido.',
  ],
})
