import { HugeiconsIcon } from '@hugeicons/react'
import { Globe02Icon, SquareLock01Icon, UserMultipleIcon } from '@hugeicons/core-free-icons'
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Field } from '../input/Input'
import { Select } from './Select'
import { Combobox, MultiCombobox, type ComboboxOption } from '../combobox/Combobox'

interface SelectDemoProps {
  size: 'sm' | 'md' | 'lg'
  withIcons: boolean
  withDescriptions: boolean
  disabled: boolean
  invalid: boolean
  placeholder: string
  grouped: boolean
}

const timezones = [
  { value: 'america/sao_paulo', label: 'São Paulo', description: 'UTC−03:00', group: 'Américas' },
  { value: 'america/new_york', label: 'Nova York', description: 'UTC−05:00', group: 'Américas' },
  { value: 'america/los_angeles', label: 'Los Angeles', description: 'UTC−08:00', group: 'Américas' },
  { value: 'europe/lisbon', label: 'Lisboa', description: 'UTC±00:00', group: 'Europa' },
  { value: 'europe/london', label: 'Londres', description: 'UTC±00:00', group: 'Europa' },
  { value: 'europe/berlin', label: 'Berlim', description: 'UTC+01:00', group: 'Europa' },
  { value: 'asia/tokyo', label: 'Tóquio', description: 'UTC+09:00', group: 'Ásia e Pacífico' },
  { value: 'asia/singapore', label: 'Singapura', description: 'UTC+08:00', group: 'Ásia e Pacífico' },
  { value: 'australia/sydney', label: 'Sydney', description: 'UTC+10:00', group: 'Ásia e Pacífico' },
]

const visibility = [
  { value: 'private', label: 'Privado', description: 'Só você pode abrir', icon: <HugeiconsIcon icon={SquareLock01Icon} aria-hidden /> },
  { value: 'team', label: 'Equipe', description: 'Todos do seu espaço de trabalho', icon: <HugeiconsIcon icon={UserMultipleIcon} aria-hidden /> },
  { value: 'public', label: 'Público', description: 'Qualquer pessoa com o link', icon: <HugeiconsIcon icon={Globe02Icon} aria-hidden /> },
  { value: 'archived', label: 'Arquivado', description: 'Somente leitura, fora das listas', disabled: true },
]

export const selectDefinition = defineComponent<SelectDemoProps>({
  id: 'select',
  name: 'Lista de opções',
  term: 'Select',
  description: 'Lista para escolher uma opção, que se comporta como a do navegador: digite para pular até uma opção, use grupos, Home/End e opções desativadas. A lista abre para o lado da tela onde há espaço.',
  category: 'selects',
  tags: ['opções', 'formulário', 'teclado', 'grupos', 'select', 'dropdown'],
  addedAt: '2026-11-14T10:15:00Z',
  files: [
    { name: 'Select.tsx', path: 'components/select/Select.tsx' },
    { name: 'floating.ts', path: 'components/_shared/floating.ts' },
  ],
  reference: { label: 'WAI-ARIA APG: combobox só de seleção', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/' },
  defaultProps: { size: 'md', withIcons: true, withDescriptions: true, disabled: false, invalid: false, placeholder: 'Escolha a visibilidade', grouped: false },
  controls: {
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md', 'lg') },
    withIcons: { type: 'boolean', label: 'Ícones nas opções' },
    withDescriptions: { type: 'boolean', label: 'Descrições' },
    placeholder: { type: 'text', label: 'Texto de exemplo' },
    disabled: { type: 'boolean', label: 'Desativado' },
    invalid: { type: 'boolean', label: 'Inválido' },
    grouped: { type: 'boolean', label: 'Grupos de opções', description: 'Fusos horários agrupados por região' },
  },
  variants: [
    { name: 'Opções detalhadas', props: { withIcons: true, withDescriptions: true } },
    { name: 'Agrupado', props: { grouped: true, placeholder: 'Escolha um fuso horário' } },
    { name: 'Simples', props: { withIcons: false, withDescriptions: false } },
    { name: 'Compacto', props: { size: 'sm', withDescriptions: false } },
  ],
  Preview: ({ size, withIcons, withDescriptions, disabled, invalid, placeholder, grouped }) => {
    const [value, setValue] = useSyncedState<string | null>(null)
    const source = grouped ? timezones : visibility
    const opts = source.map((o) => ({ ...o, icon: withIcons && 'icon' in o ? o.icon : undefined, description: withDescriptions ? o.description : undefined }))
    return (
      <Field
        label={grouped ? 'Fuso horário' : 'Visibilidade'}
        hint={grouped ? 'Com o campo em foco, digite “l” e repita para alternar entre Los Angeles, Lisboa e Londres.' : undefined}
        error={invalid ? 'Escolha quem pode ver este projeto.' : undefined}
        className="w-72 max-w-full"
      >
        {(f) => <Select {...f} options={opts} value={value} onValueChange={setValue} size={size} disabled={disabled} invalid={invalid} placeholder={placeholder} />}
      </Field>
    )
  },
  usage: (p) =>
    `import { Select } from './Select'\n\nconst options = [\n  { value: 'private', label: 'Privado', description: 'Só você pode abrir' },\n  { value: 'team', label: 'Equipe' },\n]\n\n` +
    jsx('Select', { options: raw('options'), value: raw('value'), onValueChange: raw('setValue'), size: p.size, placeholder: p.placeholder, disabled: p.disabled, invalid: p.invalid }, { defaults: { size: 'md' } }),
  a11y: [
    'Teclas: ↑ ↓ Home End movem, Enter ou Espaço selecionam, Esc fecha.',
    'Digitar pula para a opção pelo nome: com a lista aberta, move o destaque; fechada, troca o valor, como na lista nativa. Repetir uma letra alterna entre as opções que começam com ela.',
    'Os grupos usam role="group" com o título como rótulo, então o nome do grupo é anunciado ao entrar nele.',
    'Usa aria-activedescendant, então o foco continua no botão que abre a lista.',
  ],
})

const frameworks: ComboboxOption[] = [
  { value: 'react', label: 'React', hint: 'Biblioteca de interface' },
  { value: 'vue', label: 'Vue', hint: 'Framework' },
  { value: 'svelte', label: 'Svelte', hint: 'Compilador' },
  { value: 'solid', label: 'Solid', hint: 'Signals' },
  { value: 'angular', label: 'Angular', hint: 'Framework' },
  { value: 'qwik', label: 'Qwik', hint: 'Retomável' },
  { value: 'preact', label: 'Preact', hint: '3 kB' },
  { value: 'lit', label: 'Lit', hint: 'Web Components' },
]

interface ComboDemoProps {
  multiple: boolean
  allowCreate: boolean
  disabled: boolean
  placeholder: string
}

export const comboboxDefinition = defineComponent<ComboDemoProps>({
  id: 'combobox',
  name: 'Autocompletar',
  term: 'Combobox',
  description: 'Lista de opções com busca: digite para filtrar, limpe com um botão e, se quiser, crie uma opção nova. Também permite escolher várias, com caixas de seleção, contagem e botão Limpar.',
  category: 'selects',
  tags: ['busca', 'filtro', 'autocompletar', 'criar', 'seleção múltipla', 'combobox', 'autocomplete'],
  addedAt: '2026-11-14T10:17:00Z',
  files: [
    { name: 'Combobox.tsx', path: 'components/combobox/Combobox.tsx' },
    { name: 'floating.ts', path: 'components/_shared/floating.ts' },
  ],
  reference: { label: 'WAI-ARIA APG: combobox com lista de sugestões', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/' },
  defaultProps: { multiple: false, allowCreate: true, disabled: false, placeholder: 'Buscar frameworks…' },
  controls: {
    multiple: { type: 'boolean', label: 'Várias opções', description: 'Marca e desmarca opções; a lista continua aberta' },
    allowCreate: { type: 'boolean', label: 'Permitir criar', description: 'Adiciona uma linha para criar a opção digitada' },
    placeholder: { type: 'text', label: 'Texto de exemplo', description: 'Aparece com o campo vazio: apague a opção escolhida para vê-lo' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Com criação', props: { allowCreate: true } },
    { name: 'Lista fixa', props: { allowCreate: false } },
    { name: 'Seleção múltipla', props: { multiple: true, placeholder: 'Filtrar frameworks…' } },
  ],
  Preview: ({ multiple, allowCreate, disabled, placeholder }) => {
    const [opts, setOpts] = useSyncedState(frameworks)
    const [value, setValue] = useSyncedState<string | null>('react')
    const [values, setValues] = useSyncedState<string[]>(['react', 'svelte'])
    if (multiple)
      return (
        <div className="w-72 max-w-full pb-56">
          <MultiCombobox aria-label="Frameworks" options={opts} values={values} onValuesChange={setValues} placeholder={placeholder} disabled={disabled} />
        </div>
      )
    return (
      <div className="w-72 max-w-full">
        <Combobox
          aria-label="Framework"
          options={opts}
          value={value}
          onValueChange={setValue}
          placeholder={placeholder}
          disabled={disabled}
          onCreate={
            allowCreate
              ? (label) => {
                  const v = label.toLowerCase().replace(/\s+/g, '-')
                  setOpts((o) => [...o, { value: v, label, hint: 'Adicionado' }])
                  setValue(v)
                }
              : undefined
          }
        />
      </div>
    )
  },
  usage: (p) =>
    p.multiple
      ? `import { MultiCombobox } from './Combobox'\n\n` +
        jsx('MultiCombobox', { 'aria-label': 'Frameworks', options: raw('frameworks'), values: raw('values'), onValuesChange: raw('setValues'), placeholder: p.placeholder, disabled: p.disabled }, { multiline: true })
      : `import { Combobox } from './Combobox'\n\n` +
    jsx(
      'Combobox',
      { 'aria-label': 'Framework', options: raw('frameworks'), value: raw('value'), onValueChange: raw('setValue'), placeholder: p.placeholder, onCreate: p.allowCreate ? raw('addFramework') : undefined, disabled: p.disabled },
      { multiline: true },
    ),
  a11y: [
    'Usa role="combobox" com aria-autocomplete="list" e aria-activedescendant.',
    'Esc fecha a lista; um segundo Esc apaga o texto da busca.',
    'Na seleção múltipla, a lista é aria-multiselectable, cada opção informa aria-selected e o campo anuncia quantas estão selecionadas.',
  ],
})
