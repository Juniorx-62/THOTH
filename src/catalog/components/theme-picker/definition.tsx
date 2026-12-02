import { defineComponent, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { ThemePicker, type ThemeChoice } from './ThemePicker'

interface ThemePickerDemoProps {
  value: string
  set: 'themes' | 'schemes' | 'all'
  layout: 'grid' | 'reel'
  descriptions: boolean
  hideLabel: boolean
  disabled: boolean
}

/** The themes of THOTH itself: the miniatures read the real tokens through data-theme. */
const themes: ThemeChoice[] = [
  { value: 'dark', label: 'Escuro', theme: 'dark', description: 'Fundo carvão, limão na ação e lavanda no que está escolhido.' },
  { value: 'light', label: 'Claro', theme: 'light', description: 'Fundo de papel, para ler com muita luz.' },
  { value: 'system', label: 'Do sistema', theme: 'system', description: 'Troca sozinho com o escuro e o claro do aparelho.' },
]

/** Example schemes: colours that belong to the demo, not to THOTH. */
const schemes: ThemeChoice[] = [
  {
    value: 'ocean',
    label: 'Oceano',
    description: 'Azul profundo com ciano na ação.',
    theme: 'dark',
    colors: { background: '#0B1E2D', sidebar: '#0F2A3D', card: '#12344B', line: '#2F5F7D', text: '#E6F3FA', muted: '#7FA8C0', accent: '#3FB8E0', select: '#8EE0C8' },
  },
  {
    value: 'forest',
    label: 'Floresta',
    description: 'Verde escuro com um toque de âmbar.',
    theme: 'dark',
    colors: { background: '#10201A', sidebar: '#152A22', card: '#1B3329', line: '#3C6B58', text: '#E9F4EE', muted: '#86AF9C', accent: '#7FD66B', select: '#E8C468' },
  },
  {
    value: 'sand',
    label: 'Areia',
    description: 'Tons de papel quente, com telha na ação.',
    theme: 'light',
    colors: { background: '#F4EEE3', sidebar: '#EBE2D2', card: '#FBF8F2', line: '#CDBFA6', text: '#2B2418', muted: '#8F8266', accent: '#B5532A', select: '#2E6F95' },
  },
]

const pick = (set: ThemePickerDemoProps['set']) => (set === 'themes' ? themes : set === 'schemes' ? schemes : [...themes, ...schemes])
const withDescriptions = (list: ThemeChoice[], on: boolean): ThemeChoice[] => (on ? list : list.map(({ description: _description, ...rest }) => rest))

function ThemePickerDemo({ value, set, layout, descriptions, hideLabel, disabled }: ThemePickerDemoProps) {
  const [chosen, setChosen] = useSyncedState(value)
  const options = withDescriptions(pick(set), descriptions)
  const name = options.find((o) => o.value === chosen)?.label
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
      <ThemePicker label="Aparência do painel" options={options} value={chosen} onValueChange={setChosen} layout={layout} hideLabel={hideLabel} disabled={disabled} />
      <p className="text-xs text-fg-subtle">{name ? `Escolhido: ${name}` : 'Nenhuma opção escolhida'}</p>
    </div>
  )
}

const quote = (s: string) => `'${s.replace(/'/g, "\\'")}'`

function optionsCode(p: ThemePickerDemoProps) {
  const list = withDescriptions(pick(p.set), p.descriptions)
  const items = list.map((o) => {
    const parts = [`value: ${quote(o.value)}`, `label: ${quote(o.label)}`]
    if (o.description) parts.push(`description: ${quote(String(o.description))}`)
    if (o.theme) parts.push(`theme: ${quote(o.theme)}`)
    if (o.colors) parts.push(`colors: { ${Object.entries(o.colors).map(([k, v]) => `${k}: ${quote(String(v))}`).join(', ')} }`)
    return `    { ${parts.join(', ')} },`
  })
  return `[\n${items.join('\n')}\n  ]`
}

export const themePickerDefinition = defineComponent<ThemePickerDemoProps>({
  id: 'theme-picker',
  name: 'Seletor de tema',
  term: 'Theme picker',
  description:
    'Escolha o tema ou o esquema de cores olhando para ele: cada opção é uma miniatura viva de um painel (barra lateral, cartão e botão), pintada com as cores de verdade do tema, ou com as de um esquema de exemplo. Funciona como botões de opção: as setas trocam e a opção escolhida é anunciada.',
  category: 'radio-groups',
  tags: ['tema', 'esquema de cores', 'aparência', 'modo escuro', 'modo claro', 'miniatura', 'prévia', 'paleta', 'theme', 'color scheme', 'appearance', 'dark mode'],
  addedAt: '2026-11-28T10:00:00Z',
  files: [
    { name: 'ThemePicker.tsx', path: 'components/theme-picker/ThemePicker.tsx' },
    { name: 'scheme.ts', path: 'components/theme-picker/scheme.ts' },
  ],
  reference: { label: 'WAI-ARIA APG: grupo de botões de opção', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/' },
  defaultProps: { value: 'dark', set: 'all', layout: 'grid', descriptions: true, hideLabel: false, disabled: false },
  controls: {
    value: {
      type: 'select',
      label: 'Opção inicial',
      options: [...themes, ...schemes].map((o) => ({ value: o.value, label: o.label })),
    },
    set: {
      type: 'segmented',
      label: 'Opções',
      options: [
        { value: 'themes', label: 'Temas do THOTH' },
        { value: 'schemes', label: 'Esquemas de exemplo' },
        { value: 'all', label: 'Todas' },
      ],
    },
    layout: {
      type: 'segmented',
      label: 'Disposição',
      options: [
        { value: 'grid', label: 'Em grade' },
        { value: 'reel', label: 'Em carretel' },
      ],
    },
    descriptions: { type: 'boolean', label: 'Descrições' },
    hideLabel: { type: 'boolean', label: 'Esconder o título', description: 'Ele continua sendo o nome do grupo para leitores de tela' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Temas do THOTH', props: { set: 'themes' } },
    { name: 'Esquemas de exemplo', props: { set: 'schemes', value: 'ocean' } },
    { name: 'Em carretel', props: { layout: 'reel', value: 'forest' } },
    { name: 'Sem descrições', props: { descriptions: false, set: 'themes' } },
  ],
  states: [
    { name: 'Padrão', props: {} },
    { name: 'Escolha no meio da lista', props: { value: 'forest' } },
    { name: 'Escolhido o tema do sistema', props: { value: 'system', set: 'themes' } },
    { name: 'Desativado', props: { disabled: true } },
  ],
  layout: 'fill',
  Preview: (props) => <ThemePickerDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { ThemePicker } from './ThemePicker'\n\n` +
    `const [tema, setTema] = useState('${p.value}')\n\n` +
    jsx(
      'ThemePicker',
      {
        label: 'Aparência do painel',
        value: raw('tema'),
        onValueChange: raw('setTema'),
        layout: p.layout,
        hideLabel: p.hideLabel,
        disabled: p.disabled,
        options: raw(optionsCode(p)),
      },
      { defaults: { layout: 'grid' }, multiline: true },
    ),
  a11y: [
    'É um grupo de botões de opção de verdade (input type="radio" dentro de um fieldset com legenda): o Tab entra no grupo, as setas trocam a opção e o leitor de tela diz o nome, “selecionado” e a posição, como “2 de 6”.',
    'A miniatura é só uma imagem de apoio e fica fora do leitor de tela; o nome da opção vem do rótulo e a descrição é lida junto.',
    'A escolha aparece pela borda lavanda e pelo ícone de marcação, não só pela cor.',
    'A miniatura do tema “Do sistema” mostra o escuro e o claro lado a lado. Quem aplica o tema ao site é o seu código: o seletor só avisa qual opção foi escolhida.',
    'No modo em carretel, a fileira rola para os lados, e o foco do teclado leva a opção escolhida para a área visível.',
  ],
})
