import { defineComponent, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { MaskInput, formatMask, unmask, type MaskKind } from './MaskInput'

interface MaskDemoProps {
  mask: MaskKind
  value: string
  validate: boolean
  showValues: boolean
  required: boolean
  disabled: boolean
}

const demo: Record<MaskKind, { label: string; hint: string }> = {
  cpf: { label: 'CPF', hint: 'Digite só os números. Os pontos e o traço entram sozinhos.' },
  cnpj: { label: 'CNPJ da empresa', hint: 'Aceita também o CNPJ com letras, o novo formato da Receita Federal.' },
  cep: { label: 'CEP', hint: 'Oito números, como 01310-100.' },
  phone: { label: 'Celular ou telefone fixo', hint: 'Com DDD. O formato muda sozinho para celular ou fixo.' },
  card: { label: 'Número do cartão', hint: 'Visa, Mastercard, Elo, Hipercard ou American Express.' },
  date: { label: 'Data de nascimento', hint: 'Dia, mês e ano, como 15/11/1990.' },
  plate: { label: 'Placa do carro', hint: 'Modelo Mercosul (BRA2E19) ou antigo (ABC-1234).' },
}

function MaskDemo({ mask, value, validate, showValues, required, disabled }: MaskDemoProps) {
  const [current, setCurrent] = useSyncedState(value)
  const clean = unmask(current, mask)
  return (
    <div className="flex w-[min(320px,100%)] flex-col gap-4">
      <MaskInput
        label={demo[mask].label}
        hint={demo[mask].hint}
        mask={mask}
        value={current}
        onValueChange={(next) => setCurrent(next)}
        validate={validate}
        required={required}
        disabled={disabled}
      />
      {showValues && (
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 rounded-lg border border-border bg-background-subtle px-3 py-2 text-xs">
          <dt className="text-fg-subtle">Sem máscara</dt>
          <dd className="truncate font-mono text-fg">{clean || '(vazio)'}</dd>
          <dt className="text-fg-subtle">Formatado</dt>
          <dd className="truncate font-mono text-fg">{formatMask(clean, mask) || '(vazio)'}</dd>
        </dl>
      )}
    </div>
  )
}

export const maskInputDefinition = defineComponent<MaskDemoProps>({
  id: 'mask-input',
  name: 'Campo com máscara',
  term: 'Masked input',
  description:
    'Campo que formata enquanto você digita: CPF, CNPJ, CEP, telefone, cartão, data e placa de carro. Entrega o valor só com os caracteres e o valor formatado, e pode conferir os dígitos do CPF e do CNPJ.',
  category: 'inputs',
  tags: ['máscara', 'CPF', 'CNPJ', 'CEP', 'telefone', 'cartão de crédito', 'placa', 'validação', 'input mask', 'mask'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'MaskInput.tsx', path: 'components/mask-input/MaskInput.tsx' }],
  reference: { label: 'Maskito: máscaras de campo de texto', url: 'https://maskito.dev/' },
  defaultProps: { mask: 'cpf', value: '', validate: true, showValues: true, required: false, disabled: false },
  controls: {
    mask: {
      type: 'select',
      label: 'Formato',
      options: [
        { value: 'cpf', label: 'CPF' },
        { value: 'cnpj', label: 'CNPJ' },
        { value: 'cep', label: 'CEP' },
        { value: 'phone', label: 'Telefone (fixo ou celular)' },
        { value: 'card', label: 'Cartão de crédito' },
        { value: 'date', label: 'Data (dd/mm/aaaa)' },
        { value: 'plate', label: 'Placa de carro' },
      ],
    },
    value: { type: 'text', label: 'Valor inicial', placeholder: 'Só os caracteres, sem pontos' },
    validate: { type: 'boolean', label: 'Validar', description: 'Confere os dígitos do CPF, do CNPJ e do cartão e se a data existe' },
    showValues: { type: 'boolean', label: 'Mostrar os valores entregues' },
    required: { type: 'boolean', label: 'Obrigatório' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'CPF com validação', props: {} },
    { name: 'CNPJ com letras', props: { mask: 'cnpj', value: '12ABC34501DE35' } },
    { name: 'Celular ou fixo', props: { mask: 'phone', value: '11987654321' } },
    { name: 'Cartão de crédito', props: { mask: 'card', value: '4111111111111111' } },
    { name: 'Placa do carro', props: { mask: 'plate', value: 'BRA2E19', validate: false } },
  ],
  states: [
    { name: 'Vazio', props: {} },
    { name: 'CPF válido', props: { value: '52998224725' } },
    { name: 'CPF inválido', props: { value: '12345678900' } },
    { name: 'Desativado', props: { value: '52998224725', disabled: true } },
  ],
  Preview: (props) => <MaskDemo key={props.mask} {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { MaskInput } from './MaskInput'\n\n` +
    `const [value, setValue] = useState('')\n\n` +
    jsx(
      'MaskInput',
      {
        label: demo[p.mask].label,
        mask: p.mask,
        value: raw('value'),
        onValueChange: raw('(semMascara, formatado) => setValue(semMascara)'),
        validate: p.validate,
        required: p.required,
        disabled: p.disabled,
      },
      { multiline: true },
    ),
  a11y: [
    'É um campo de texto com rótulo de verdade. O formato esperado aparece no texto de exemplo e pode ir na dica, que fica ligada ao campo por aria-describedby.',
    'O teclado do celular se ajusta: numérico para CPF, CEP, cartão e data; de telefone para telefone; com letras para CNPJ e placa.',
    'Editar no meio não joga o cursor para o fim. Backspace sobre um ponto ou traço apaga o número anterior, e colar um valor com ou sem pontuação funciona.',
    'Os erros aparecem com ícone e texto, marcam o campo com aria-invalid e são anunciados sem interromper (aria-live="polite").',
    'Com name, o formulário envia o valor sem máscara num campo oculto.',
  ],
})
