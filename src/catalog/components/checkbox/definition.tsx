import { defineComponent, options, toneOptions, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Checkbox } from './Checkbox'
import { RadioGroup } from '../radio-group/RadioGroup'
import { Switch, type SwitchColor, type SwitchSize } from '../switch/Switch'

interface CheckboxDemoProps {
  label: string
  description: string
  size: 'sm' | 'md'
  mode: 'single' | 'group'
  disabled: boolean
  invalid: boolean
}

const perms = ['Ver', 'Editar', 'Publicar']

export const checkboxDefinition = defineComponent<CheckboxDemoProps>({
  id: 'checkbox',
  name: 'Caixa de seleção',
  term: 'Checkbox',
  description: 'Caixa de marcar com texto de apoio e um estado “parcial”, para quando só parte de um grupo está marcada. Use para opções independentes, que a pessoa pode marcar juntas.',
  category: 'checkboxes',
  tags: ['formulário', 'marcar', 'checkbox', 'parcial', 'selecionar tudo', 'indeterminado'],
  addedAt: '2026-11-14T10:20:00Z',
  files: [{ name: 'Checkbox.tsx', path: 'components/checkbox/Checkbox.tsx' }],
  reference: { label: 'WAI-ARIA APG: caixa de seleção (mista)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/' },
  defaultProps: { label: 'Receber novidades por e-mail', description: 'Um e-mail a cada nova versão. Sem propaganda.', size: 'md', mode: 'single', disabled: false, invalid: false },
  controls: {
    mode: { type: 'segmented', label: 'Demonstração', options: [{ value: 'single', label: 'Única' }, { value: 'group', label: 'Grupo com subitens' }] },
    label: { type: 'text', label: 'Texto' },
    description: { type: 'text', label: 'Descrição' },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md') },
    disabled: { type: 'boolean', label: 'Desativado' },
    invalid: { type: 'boolean', label: 'Com erro' },
  },
  variants: [
    { name: 'Com descrição', props: { mode: 'single' } },
    { name: 'Grupo parcialmente marcado', props: { mode: 'group' } },
    { name: 'Só o texto', props: { mode: 'single', description: '' } },
  ],
  Preview: ({ label, description, size, mode, disabled, invalid }) => {
    const [checked, setChecked] = useSyncedState(false)
    const [selected, setSelected] = useSyncedState<string[]>(['Ver'])
    if (mode === 'single')
      return (
        <Checkbox checked={checked} onCheckedChange={setChecked} label={label} description={description || undefined} size={size} disabled={disabled} invalid={invalid} />
      )
    const all = selected.length === perms.length
    return (
      <div className="flex flex-col gap-3">
        <Checkbox
          label="Todas as permissões"
          size={size}
          disabled={disabled}
          checked={all}
          indeterminate={!all && selected.length > 0}
          onCheckedChange={(v) => setSelected(v ? perms : [])}
        />
        <div className="ml-6 flex flex-col gap-2.5 border-l border-border pl-4">
          {perms.map((p) => (
            <Checkbox
              key={p}
              label={p}
              size={size}
              disabled={disabled}
              checked={selected.includes(p)}
              onCheckedChange={(v) => setSelected((s) => (v ? [...s, p] : s.filter((x) => x !== p)))}
            />
          ))}
        </div>
      </div>
    )
  },
  usage: (p) =>
    `import { Checkbox } from './Checkbox'\n\n` +
    (p.mode === 'group'
      ? jsx('Checkbox', { label: 'Todas as permissões', checked: raw('all'), indeterminate: raw('some && !all'), onCheckedChange: raw('toggleAll') }, { multiline: true })
      : jsx(
          'Checkbox',
          { label: p.label, description: p.description || undefined, size: p.size, checked: raw('checked'), onCheckedChange: raw('setChecked'), disabled: p.disabled, invalid: p.invalid },
          { defaults: { size: 'md' }, multiline: true },
        )),
  a11y: ['É um input nativo: Espaço marca e desmarca, o envio de formulários funciona e o estado parcial é anunciado como aria-checked="mixed".'],
})

interface RadioDemoProps {
  variant: 'default' | 'cards'
  orientation: 'vertical' | 'horizontal'
  withDescriptions: boolean
  disabled: boolean
}

const plans = [
  { value: 'hobby', label: 'Pessoal', description: 'Projetos pessoais, 1 usuário', meta: 'Grátis' },
  { value: 'pro', label: 'Pro', description: 'Projetos ilimitados, 5 usuários', meta: 'R$ 49/mês' },
  { value: 'team', label: 'Equipe', description: 'Login único, histórico de atividades e permissões', meta: 'R$ 149/mês' },
]

export const radioDefinition = defineComponent<RadioDemoProps>({
  id: 'radio-group',
  name: 'Botões de opção',
  term: 'Radio group',
  description: 'Grupo de opções em que só uma pode ser escolhida, com uma variação em cartões para escolher planos. As setas do teclado mudam a escolha, como em qualquer formulário.',
  category: 'radio-groups',
  tags: ['formulário', 'escolha única', 'planos', 'cartões', 'radio', 'fieldset'],
  addedAt: '2026-11-14T10:22:00Z',
  files: [{ name: 'RadioGroup.tsx', path: 'components/radio-group/RadioGroup.tsx' }],
  reference: { label: 'WAI-ARIA APG: grupo de botões de opção', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/' },
  defaultProps: { variant: 'cards', orientation: 'vertical', withDescriptions: true, disabled: false },
  controls: {
    variant: { type: 'segmented', label: 'Variação', options: options('default', 'cards') },
    orientation: { type: 'segmented', label: 'Orientação', options: options('vertical', 'horizontal') },
    withDescriptions: { type: 'boolean', label: 'Descrições' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Cartões de plano', props: { variant: 'cards', orientation: 'vertical' } },
    { name: 'Em linha', props: { variant: 'default', orientation: 'horizontal', withDescriptions: false } },
    { name: 'Lista empilhada', props: { variant: 'default', orientation: 'vertical' } },
  ],
  Preview: ({ variant, orientation, withDescriptions, disabled }) => {
    const [value, setValue] = useSyncedState('pro')
    return (
      <RadioGroup
        className={orientation === 'horizontal' && variant === 'cards' ? 'w-[min(640px,100%)]' : 'w-80 max-w-full'}
        label="Plano"
        variant={variant}
        orientation={orientation}
        disabled={disabled}
        value={value}
        onValueChange={setValue}
        options={plans.map((p) => ({ ...p, description: withDescriptions ? p.description : undefined, meta: variant === 'cards' ? p.meta : undefined }))}
      />
    )
  },
  usage: (p) =>
    `import { RadioGroup } from './RadioGroup'\n\n` +
    jsx('RadioGroup', { label: 'Plano', options: raw('plans'), value: raw('plan'), onValueChange: raw('setPlan'), variant: p.variant, orientation: p.orientation, disabled: p.disabled }, { defaults: { variant: 'default', orientation: 'vertical' } }),
  a11y: ['O <fieldset> e a <legend> dão nome ao grupo; os botões de opção nativos já mudam a escolha com as setas.', 'Na variação em cartões, o contorno de foco envolve o cartão inteiro, com :has(:focus-visible).'],
})

interface SwitchDemoProps {
  label: string
  description: string
  size: SwitchSize
  color: SwitchColor
  labelPosition: 'start' | 'end'
  disabled: boolean
}

export const switchDefinition = defineComponent<SwitchDemoProps>({
  id: 'switch',
  name: 'Interruptor',
  term: 'Switch',
  description: 'Liga e desliga uma opção na hora, sem precisar salvar. Use em configurações; tem três tamanhos, cores por significado e o texto antes ou depois do controle.',
  category: 'radio-groups',
  tags: ['ligar', 'desligar', 'alternar', 'configurações', 'toggle', 'switch'],
  addedAt: '2026-11-14T10:24:00Z',
  files: [{ name: 'Switch.tsx', path: 'components/switch/Switch.tsx' }],
  reference: { label: 'WAI-ARIA APG: interruptor', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/switch/' },
  defaultProps: { label: 'Backup automático', description: 'Salva uma cópia dos seus arquivos todas as noites.', size: 'md', color: 'primary', labelPosition: 'end', disabled: false },
  controls: {
    label: { type: 'text', label: 'Texto' },
    description: { type: 'text', label: 'Descrição' },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md', 'lg') },
    color: { type: 'color', label: 'Cor', options: toneOptions('primary', 'success', 'warning', 'error', 'accent') },
    labelPosition: { type: 'segmented', label: 'Posição do texto', options: [{ value: 'start', label: 'Antes' }, { value: 'end', label: 'Depois' }] },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Linha de configurações', props: { labelPosition: 'start' } },
    { name: 'Cor de sucesso', props: { color: 'success', label: 'Sincronização ativa', description: '' } },
    { name: 'Pequeno', props: { size: 'sm', description: '' } },
  ],
  states: [
    { name: 'Padrão', props: {} },
    { name: 'Desativado', props: { disabled: true } },
  ],
  Preview: ({ label, description, size, color, labelPosition, disabled }) => {
    const [on, setOn] = useSyncedState(true)
    return (
      <Switch
        className={labelPosition === 'start' ? 'w-80 max-w-full' : ''}
        checked={on}
        onCheckedChange={setOn}
        label={label || undefined}
        aria-label={label || 'Ligar ou desligar'}
        description={description || undefined}
        size={size}
        color={color}
        labelPosition={labelPosition}
        disabled={disabled}
      />
    )
  },
  usage: (p) =>
    `import { Switch } from './Switch'\n\n` +
    jsx(
      'Switch',
      { checked: raw('enabled'), onCheckedChange: raw('setEnabled'), label: p.label, description: p.description || undefined, size: p.size, color: p.color, labelPosition: p.labelPosition, disabled: p.disabled },
      { defaults: { size: 'md', color: 'primary', labelPosition: 'end' }, multiline: true },
    ),
  a11y: ['Usa role="switch" com aria-checked; Espaço e Enter ligam e desligam.', 'A mudança vale na hora. Quando ela depende de um botão de salvar, use uma caixa de seleção.'],
})
