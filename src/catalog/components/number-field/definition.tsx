import { HugeiconsIcon } from '@hugeicons/react'
import { Building03Icon, CloudIcon, ServerStack01Icon, UserMultipleIcon } from '@hugeicons/core-free-icons'
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { NumberField } from './NumberField'
import { Slider } from '../slider/Slider'
import { PasswordField } from '../password-field/PasswordField'
import { MoneyInput } from '../money-input/MoneyInput'
import { ChoiceCards } from '../choice-cards/ChoiceCards'

const ADDED = '2026-11-15T18:30:00Z'

/* ---------------------------------------------------------------------- */

interface NumberDemoProps {
  value: number
  min: number
  max: number
  step: number
  decimals: number
  suffix: string
}

export const numberFieldDefinition = defineComponent<NumberDemoProps>({
  id: 'number-field',
  name: 'Campo numérico',
  term: 'Number field',
  description: 'Campo para números: digite à vontade, ajuste com as setas ↑/↓ (com Shift, de 10 em 10), vá aos limites com Home/End ou segure − e + para repetir. Ao confirmar, o valor é ajustado aos limites e formatado.',
  category: 'inputs',
  tags: ['quantidade', 'números', 'teclado', 'contador', 'spinbutton'],
  addedAt: ADDED,
  files: [{ name: 'NumberField.tsx', path: 'components/number-field/NumberField.tsx' }],
  reference: { label: 'WAI-ARIA APG: spinbutton', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/' },
  defaultProps: { value: 10, min: 1, max: 500, step: 1, decimals: 0, suffix: 'licenças' },
  controls: {
    value: { type: 'number', label: 'Valor', min: 0, max: 500 },
    min: { type: 'number', label: 'Mínimo', min: 0, max: 100 },
    max: { type: 'number', label: 'Máximo', min: 10, max: 1000, step: 10 },
    step: { type: 'number', label: 'Incremento', min: 0.1, max: 50, step: 0.1 },
    decimals: { type: 'number', label: 'Casas decimais', min: 0, max: 3 },
    suffix: { type: 'text', label: 'Unidade' },
  },
  variants: [
    { name: 'Licenças', props: {} },
    { name: 'Armazenamento (decimais)', props: { value: 2.5, min: 0.5, max: 64, step: 0.5, decimals: 1, suffix: 'TB' } },
    { name: 'Porcentagem', props: { value: 20, min: 0, max: 100, step: 5, suffix: '%' } },
  ],
  Preview: ({ value, min, max, step, decimals, suffix }) => {
    const [v, setV] = useSyncedState(value)
    return (
      <NumberField
        className="w-56"
        label="Quantidade"
        value={v}
        onValueChange={setV}
        min={min}
        max={max}
        step={step}
        decimals={decimals}
        suffix={suffix || undefined}
        hint={`Entre ${min.toLocaleString('pt-BR')} e ${max.toLocaleString('pt-BR')}`}
      />
    )
  },
  usage: (p) =>
    `import { NumberField } from './NumberField'\n\n` +
    jsx('NumberField', { label: 'Licenças', value: raw('seats'), onValueChange: raw('setSeats'), min: p.min, max: p.max, step: p.step, decimals: p.decimals, suffix: p.suffix || undefined }, { defaults: { step: 1, decimals: 0 }, multiline: true }),
  a11y: [
    'Usa role="spinbutton" com aria-valuenow, aria-valuemin e aria-valuemax, e um aria-valuetext que inclui a unidade.',
    '↑/↓ ajustam o valor; Shift+↑/↓ e PageUp/PageDown, de 10 em 10; Home/End vão aos limites; Enter confirma o que foi digitado.',
    'Os botões − e + são atalhos para mouse e toque, fora da ordem do Tab; pelo teclado, tudo se faz no próprio campo.',
  ],
})

/* ---------------------------------------------------------------------- */

interface SliderDemoProps {
  value: number
  min: number
  max: number
  step: number
  unit: string
  marks: boolean
}

export const sliderDefinition = defineComponent<SliderDemoProps>({
  id: 'slider',
  name: 'Controle deslizante',
  term: 'Slider',
  description: 'Escolha um valor arrastando o controle ao longo de uma faixa, com o número sempre à vista e marcas com nome. Usa o controle nativo do navegador, então teclado, toque e leitores de tela já funcionam.',
  category: 'date-pickers',
  tags: ['faixa', 'volume', 'limite', 'nativo', 'slider', 'range'],
  addedAt: ADDED,
  files: [{ name: 'Slider.tsx', path: 'components/slider/Slider.tsx' }],
  reference: { label: 'MDN: <input type="range">', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/range' },
  defaultProps: { value: 60, min: 0, max: 100, step: 5, unit: '%', marks: true },
  controls: {
    value: { type: 'number', label: 'Valor', min: 0, max: 100 },
    step: { type: 'number', label: 'Incremento', min: 1, max: 25 },
    unit: { type: 'text', label: 'Unidade' },
    marks: { type: 'boolean', label: 'Marcas' },
  },
  variants: [
    { name: 'Porcentagem', props: {} },
    { name: 'Ajuste fino (de 1 em 1)', props: { step: 1, marks: false } },
  ],
  Preview: ({ value, min, max, step, unit, marks }) => {
    const [v, setV] = useSyncedState(value)
    return (
      <Slider
        className="w-[min(320px,100%)]"
        label="Limite para alerta"
        value={v}
        onValueChange={setV}
        min={min}
        max={max}
        step={step}
        format={(n) => `${n}${unit}`}
        marks={marks ? [{ value: min, label: `${min}${unit}` }, { value: (min + max) / 2, label: 'Padrão' }, { value: max, label: `${max}${unit}` }] : undefined}
      />
    )
  },
  usage: (p) =>
    `import { Slider } from './Slider'\n\n` +
    jsx(
      'Slider',
      {
        label: 'Limite para alerta',
        value: raw('value'),
        onValueChange: raw('setValue'),
        min: p.min,
        max: p.max,
        step: p.step,
        format: raw(`(n) => \`\${n}${p.unit}\``),
        // The same marks the preview shows (start, middle and end).
        marks: p.marks
          ? raw(`[{ value: ${p.min}, label: '${p.min}${p.unit}' }, { value: ${(p.min + p.max) / 2}, label: 'Padrão' }, { value: ${p.max}, label: '${p.max}${p.unit}' }]`)
          : undefined,
      },
      { defaults: { min: 0, max: 100, step: 1 }, multiline: true },
    ),
  a11y: [
    'É um <input type="range"> de verdade: setas, PageUp/PageDown, Home/End e arrastar com o dedo funcionam sem código extra.',
    'O aria-valuetext lê o valor formatado (“60%”), e o número exibido é um <output> ligado ao controle.',
  ],
})

/* ---------------------------------------------------------------------- */

interface PasswordDemoProps {
  mode: 'new' | 'current'
  meter: boolean
}

export const passwordFieldDefinition = defineComponent<PasswordDemoProps>({
  id: 'password-field',
  name: 'Campo de senha',
  term: 'Password field',
  description: 'Campo de senha com botão para mostrar ou ocultar, regras que vão sendo marcadas enquanto você digita e medidor de força. Usa o preenchimento automático certo para cadastro e para entrada.',
  category: 'inputs',
  tags: ['senha', 'segurança', 'validação', 'cadastro', 'password', 'autocomplete'],
  addedAt: ADDED,
  files: [{ name: 'PasswordField.tsx', path: 'components/password-field/PasswordField.tsx' }],
  reference: { label: 'web.dev: boas práticas para formulários de cadastro', url: 'https://web.dev/articles/sign-up-form-best-practices' },
  defaultProps: { mode: 'new', meter: true },
  controls: {
    mode: {
      type: 'segmented',
      label: 'Situação',
      options: [
        { value: 'new', label: 'Criar senha' },
        { value: 'current', label: 'Entrar' },
      ],
      description: 'Ao entrar, as regras ficam ocultas',
    },
    meter: { type: 'boolean', label: 'Medidor de força' },
  },
  variants: [
    { name: 'Criar senha', props: { mode: 'new' } },
    { name: 'Entrar', props: { mode: 'current' } },
  ],
  Preview: ({ mode, meter }) => {
    const [v, setV] = useSyncedState('')
    return (
      <PasswordField
        className="w-[min(320px,100%)]"
        label={mode === 'new' ? 'Nova senha' : 'Senha'}
        value={v}
        onValueChange={setV}
        autoComplete={mode === 'new' ? 'new-password' : 'current-password'}
        rules={mode === 'new' ? undefined : false}
        meter={mode === 'new' && meter}
      />
    )
  },
  usage: (p) =>
    `import { PasswordField } from './PasswordField'\n\n` +
    jsx(
      'PasswordField',
      { value: raw('password'), onValueChange: raw('setPassword'), autoComplete: p.mode === 'new' ? 'new-password' : 'current-password', rules: p.mode === 'new' ? undefined : false, meter: p.mode === 'new' ? p.meter : undefined },
      { defaults: { autoComplete: 'new-password', meter: true }, multiline: true },
    ),
  a11y: [
    'O botão de mostrar e ocultar usa aria-pressed e um rótulo que diz o que ele vai fazer.',
    'As regras ficam ligadas ao campo por aria-describedby, e cada uma diz se foi atendida ou não; o progresso é anunciado sem interromper.',
    'Com autocomplete="new-password", os gerenciadores de senha podem sugerir uma senha forte; na entrada, o campo usa current-password.',
  ],
})

/* ---------------------------------------------------------------------- */

interface MoneyDemoProps {
  currency: string
  max: number
  fee: number
}

export const moneyInputDefinition = defineComponent<MoneyDemoProps>({
  id: 'money-input',
  name: 'Campo de moeda',
  term: 'Currency input',
  description: 'Campo grande para valores que funciona como uma máquina registradora: os dígitos entram pela direita, sem vírgula para errar. Guarda o valor em centavos e mostra limites e tarifas enquanto você digita.',
  category: 'inputs',
  tags: ['moeda', 'valor', 'saque', 'pagamento', 'centavos', 'reais'],
  addedAt: ADDED,
  files: [{ name: 'MoneyInput.tsx', path: 'components/money-input/MoneyInput.tsx' }],
  reference: { label: 'MDN: Intl.NumberFormat (moedas)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat' },
  defaultProps: { currency: 'BRL', max: 5000, fee: 3.5 },
  controls: {
    currency: { type: 'select', label: 'Moeda', options: [
      { value: 'BRL', label: 'Real (BRL)' },
      { value: 'USD', label: 'Dólar (USD)' },
      { value: 'EUR', label: 'Euro (EUR)' },
    ] },
    max: { type: 'number', label: 'Saldo disponível', min: 10, max: 10000, step: 10 },
    fee: { type: 'number', label: 'Tarifa', min: 0, max: 10, step: 0.5 },
  },
  variants: [
    { name: 'Saque', props: {} },
    { name: 'Dólar (USD)', props: { currency: 'USD', max: 2480, fee: 0.5 } },
  ],
  Preview: ({ currency, max, fee }) => {
    const [cents, setCents] = useSyncedState(15000)
    const locale = currency === 'BRL' ? 'pt-BR' : currency === 'EUR' ? 'de-DE' : 'en-US'
    return (
      <MoneyInput
        className="w-[min(340px,100%)]"
        label="Valor do saque"
        cents={cents}
        onCentsChange={setCents}
        currency={currency}
        locale={locale}
        min={1000}
        max={Math.round(max * 100)}
        fee={Math.round(fee * 100)}
      />
    )
  },
  usage: (p) =>
    `import { MoneyInput } from './MoneyInput'\n\n` +
    jsx('MoneyInput', { label: 'Valor do saque', cents: raw('cents'), onCentsChange: raw('setCents'), currency: p.currency, min: 1000, max: Math.round(p.max * 100), fee: Math.round(p.fee * 100) }, { defaults: { currency: 'BRL' }, multiline: true }),
  a11y: [
    'O campo é anunciado com a moeda (“Valor do saque em BRL”); limites e tarifas ficam ligados a ele e são anunciados sem interromper.',
    'Delete ou Esc zeram o valor; colar “1.234,56” ou “1234” funciona.',
    'Os valores são guardados em centavos, como números inteiros, para evitar erros de arredondamento.',
  ],
})

/* ---------------------------------------------------------------------- */

interface ChoiceDemoProps {
  set: 'plan' | 'region'
  columns: 1 | 2 | 3
  disabled: boolean
}

export const choiceCardsDefinition = defineComponent<ChoiceDemoProps>({
  id: 'choice-cards',
  name: 'Cartões de escolha',
  term: 'Choice cards',
  description: 'Botões de opção em forma de cartão, para escolhas que precisam de contexto: ícone, descrição e selo. Opções desativadas explicam o motivo.',
  category: 'radio-groups',
  tags: ['opções', 'planos', 'cartões', 'seleção', 'primeiros passos', 'radio'],
  addedAt: ADDED,
  files: [{ name: 'ChoiceCards.tsx', path: 'components/choice-cards/ChoiceCards.tsx' }],
  reference: { label: 'WAI-ARIA APG: grupo de botões de opção', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/' },
  defaultProps: { set: 'plan', columns: 3, disabled: true },
  controls: {
    set: { type: 'segmented', label: 'Conteúdo', options: options('plan', 'region') },
    columns: { type: 'segmented', label: 'Colunas', options: [{ value: '1', label: '1' }, { value: '2', label: '2' }, { value: '3', label: '3' }] },
    disabled: { type: 'boolean', label: 'Uma opção desativada' },
  },
  variants: [
    { name: 'Tipo de espaço', props: {} },
    { name: 'Região (2 colunas)', props: { set: 'region', columns: 2 } },
    { name: 'Empilhado', props: { columns: 1 } },
  ],
  layout: 'center',
  Preview: ({ set, columns, disabled }) => {
    const [v, setV] = useSyncedState(set === 'plan' ? 'team' : 'eu')
    const opts =
      set === 'plan'
        ? [
            { value: 'personal', title: 'Pessoal', description: 'Só você, para projetos paralelos.', icon: <HugeiconsIcon icon={UserMultipleIcon} aria-hidden /> },
            { value: 'team', title: 'Equipe', description: 'Projetos compartilhados e permissões por pessoa.', icon: <HugeiconsIcon icon={Building03Icon} aria-hidden />, badge: 'Recomendado' },
            { value: 'enterprise', title: 'Empresa', description: 'SSO, registro de auditoria e SLA.', icon: <HugeiconsIcon icon={ServerStack01Icon} aria-hidden />, disabledReason: disabled ? 'Fale com a equipe de vendas para ativar.' : undefined },
          ]
        : [
            { value: 'us', title: 'Estados Unidos', description: 'Virgínia · menor latência para as Américas.', icon: <HugeiconsIcon icon={CloudIcon} aria-hidden /> },
            { value: 'eu', title: 'União Europeia', description: 'Frankfurt · os dados ficam na UE.', icon: <HugeiconsIcon icon={CloudIcon} aria-hidden />, badge: 'GDPR' },
            { value: 'sa', title: 'América do Sul', description: 'São Paulo.', icon: <HugeiconsIcon icon={CloudIcon} aria-hidden />, disabledReason: disabled ? 'Disponível a partir de janeiro.' : undefined },
          ]
    return (
      <div className="w-[min(720px,100%)]">
        <ChoiceCards label={set === 'plan' ? 'Tipo de espaço de trabalho' : 'Região dos dados'} options={opts} value={v} onValueChange={setV} columns={Number(columns) as 1 | 2 | 3} />
      </div>
    )
  },
  usage: (p) =>
    `import { ChoiceCards } from './ChoiceCards'\n\n` +
    jsx('ChoiceCards', { label: 'Tipo de espaço de trabalho', options: raw('options'), value: raw('type'), onValueChange: raw('setType'), columns: Number(p.columns) }, { defaults: { columns: 2 }, multiline: true }),
  a11y: [
    'Um <fieldset> com <legend> envolve botões de opção de verdade: as setas movem e selecionam, como em qualquer grupo nativo.',
    'O contorno de foco aparece no cartão inteiro; opções desativadas mantêm o motivo ligado por aria-describedby.',
  ],
})
