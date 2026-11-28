import { useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArchiveIcon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  CalendarClockIcon,
  Copy01Icon,
  Delete02Icon,
  Download01Icon,
  File02Icon,
  FileSpreadsheetIcon,
  FloppyDiskIcon,
  FolderImportIcon,
  Link02Icon,
  Mail01Icon,
  PencilEdit01Icon,
  SearchAddIcon,
  SearchMinusIcon,
  SentIcon,
} from '@hugeicons/core-free-icons'
import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { ButtonGroup, ButtonGroupItem, type ButtonGroupVariant } from './ButtonGroup'
import { SplitButton } from './SplitButton'

const ADDED = '2026-11-15T20:00:00Z'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/* ---------------------------------------------------------------------- */
/* Button group                                                            */
/* ---------------------------------------------------------------------- */

interface GroupDemoProps {
  content: 'calendar' | 'actions' | 'zoom'
  orientation: 'horizontal' | 'vertical'
  variant: ButtonGroupVariant
  size: 'sm' | 'md'
  fullWidth: boolean
  disabledItem: boolean
}

const month = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })

function GroupDemo({ content, orientation, variant, size, fullWidth, disabledItem }: GroupDemoProps) {
  const [offset, setOffset] = useState(0)
  const [zoom, setZoom] = useState(100)
  const [last, setLast] = useState('')
  const wrap = cx(fullWidth ? 'w-[min(420px,100%)]' : 'max-w-full', 'flex flex-col items-start gap-3')
  const common = { orientation, variant, size, fullWidth }

  if (content === 'calendar')
    return (
      <div className={wrap}>
        <ButtonGroup label="Navegar pelo calendário" {...common}>
          <ButtonGroupItem icon={<HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />} onClick={() => setOffset((o) => o - 1)}>
            Anterior
          </ButtonGroupItem>
          <ButtonGroupItem onClick={() => setOffset(0)} disabled={disabledItem}>
            Hoje
          </ButtonGroupItem>
          <ButtonGroupItem endIcon={<HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />} onClick={() => setOffset((o) => o + 1)}>
            Próximo
          </ButtonGroupItem>
        </ButtonGroup>
        <p className="text-xs text-fg-subtle" aria-live="polite">
          Mostrando {month.format(new Date(2026, 10 + offset, 1))}
        </p>
      </div>
    )

  if (content === 'zoom')
    return (
      <div className={wrap}>
        <ButtonGroup label="Zoom" {...common}>
          <ButtonGroupItem iconOnly icon={<HugeiconsIcon icon={SearchMinusIcon} aria-hidden />} disabled={zoom <= 50} onClick={() => setZoom((z) => Math.max(50, z - 25))}>
            Diminuir o zoom
          </ButtonGroupItem>
          <ButtonGroupItem onClick={() => setZoom(100)} disabled={disabledItem} aria-label={`Zoom em ${zoom}%. Voltar a 100%`} className="tabular-nums">
            {zoom}%
          </ButtonGroupItem>
          <ButtonGroupItem iconOnly icon={<HugeiconsIcon icon={SearchAddIcon} aria-hidden />} disabled={zoom >= 200} onClick={() => setZoom((z) => Math.min(200, z + 25))}>
            Aumentar o zoom
          </ButtonGroupItem>
        </ButtonGroup>
      </div>
    )

  const actions = [
    { label: 'Editar', icon: <HugeiconsIcon icon={PencilEdit01Icon} aria-hidden /> },
    { label: 'Duplicar', icon: <HugeiconsIcon icon={Copy01Icon} aria-hidden /> },
    { label: 'Mover', icon: <HugeiconsIcon icon={FolderImportIcon} aria-hidden /> },
    { label: 'Arquivar', icon: <HugeiconsIcon icon={ArchiveIcon} aria-hidden /> },
  ]
  return (
    <div className={wrap}>
      <ButtonGroup label="Ações do arquivo" {...common}>
        {actions.map((a, i) => (
          <ButtonGroupItem key={a.label} icon={a.icon} disabled={disabledItem && i === actions.length - 1} onClick={() => setLast(a.label)}>
            {a.label}
          </ButtonGroupItem>
        ))}
      </ButtonGroup>
      <p className="text-xs text-fg-subtle" aria-live="polite">
        {last ? `Última ação: ${last}` : 'Nenhuma ação ainda'}
      </p>
    </div>
  )
}

export const buttonGroupDefinition = defineComponent<GroupDemoProps>({
  id: 'button-group',
  name: 'Grupo de botões',
  term: 'Button group',
  description:
    'Ações relacionadas unidas num só bloco, lado a lado ou empilhadas, com texto, ícone ou os dois. Cada botão continua independente e o grupo tem um nome para leitores de tela.',
  category: 'buttons',
  tags: ['botões unidos', 'ações', 'barra de ações', 'segmentado', 'vertical', 'button group'],
  addedAt: ADDED,
  files: [{ name: 'ButtonGroup.tsx', path: 'components/button-group/ButtonGroup.tsx' }],
  reference: { label: 'Bootstrap: grupo de botões', url: 'https://getbootstrap.com/docs/5.3/components/button-group/' },
  defaultProps: { content: 'calendar', orientation: 'horizontal', variant: 'outline', size: 'md', fullWidth: false, disabledItem: false },
  controls: {
    content: {
      type: 'segmented',
      label: 'Conteúdo',
      options: [
        { value: 'calendar', label: 'Calendário' },
        { value: 'actions', label: 'Ações' },
        { value: 'zoom', label: 'Zoom' },
      ],
    },
    orientation: { type: 'segmented', label: 'Orientação', options: options('horizontal', 'vertical') },
    variant: { type: 'segmented', label: 'Estilo', options: options('outline', 'secondary', 'primary') },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md') },
    fullWidth: { type: 'boolean', label: 'Largura total' },
    disabledItem: { type: 'boolean', label: 'Desativar um botão' },
  },
  variants: [
    { name: 'Navegar pelo calendário', props: {} },
    { name: 'Ações empilhadas', props: { content: 'actions', orientation: 'vertical' } },
    { name: 'Zoom com ícones', props: { content: 'zoom', size: 'sm' } },
    { name: 'Principal', props: { variant: 'primary' } },
    { name: 'Largura total', props: { fullWidth: true, variant: 'secondary' } },
  ],
  states: [
    { name: 'Padrão', props: {} },
    { name: 'Um botão desativado', props: { disabledItem: true } },
  ],
  Preview: (props) => <GroupDemo key={props.content} {...props} />,
  usage: (p) => {
    const items =
      p.content === 'calendar'
        ? `  <ButtonGroupItem icon={<HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />} onClick={anterior}>Anterior</ButtonGroupItem>\n  <ButtonGroupItem onClick={hoje}>Hoje</ButtonGroupItem>\n  <ButtonGroupItem endIcon={<HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />} onClick={proximo}>Próximo</ButtonGroupItem>`
        : p.content === 'zoom'
          ? `  <ButtonGroupItem iconOnly icon={<HugeiconsIcon icon={SearchMinusIcon} aria-hidden />} onClick={diminuir}>Diminuir o zoom</ButtonGroupItem>\n  <ButtonGroupItem onClick={redefinir}>100%</ButtonGroupItem>\n  <ButtonGroupItem iconOnly icon={<HugeiconsIcon icon={SearchAddIcon} aria-hidden />} onClick={aumentar}>Aumentar o zoom</ButtonGroupItem>`
          : `  <ButtonGroupItem icon={<HugeiconsIcon icon={PencilEdit01Icon} aria-hidden />} onClick={editar}>Editar</ButtonGroupItem>\n  <ButtonGroupItem icon={<HugeiconsIcon icon={Copy01Icon} aria-hidden />} onClick={duplicar}>Duplicar</ButtonGroupItem>\n  <ButtonGroupItem icon={<HugeiconsIcon icon={ArchiveIcon} aria-hidden />} onClick={arquivar}>Arquivar</ButtonGroupItem>`
    const icons =
      p.content === 'calendar' ? 'ArrowLeft01Icon, ArrowRight01Icon' : p.content === 'zoom' ? 'SearchAddIcon, SearchMinusIcon' : 'ArchiveIcon, Copy01Icon, PencilEdit01Icon'
    const open = jsx(
      'ButtonGroup',
      {
        label: p.content === 'calendar' ? 'Navegar pelo calendário' : p.content === 'zoom' ? 'Zoom' : 'Ações do arquivo',
        orientation: p.orientation,
        variant: p.variant,
        size: p.size,
        fullWidth: p.fullWidth,
      },
      { defaults: { orientation: 'horizontal', variant: 'outline', size: 'md' }, children: '\u0000' },
    ).replace('\u0000', `\n${items}\n`)
    return `import { HugeiconsIcon } from '@hugeicons/react'\nimport { ${icons} } from '@hugeicons/core-free-icons'\nimport { ButtonGroup, ButtonGroupItem } from './ButtonGroup'\n\n` + open
  },
  a11y: [
    'O bloco tem role="group" e um nome (aria-label), que o leitor de tela lê ao entrar nele; cada botão continua sendo uma parada do Tab.',
    'Botões só com ícone guardam o texto escondido na tela, que vira o nome lido em voz alta, e mostram uma dica nativa ao passar o mouse.',
    'O botão em foco e o que está sob o mouse sobem sobre os vizinhos, então o contorno aparece inteiro, sem cortes.',
    'Para uma escolha que fica marcada (como o alinhamento do texto), use o Alternador; este grupo é para ações.',
  ],
})

/* ---------------------------------------------------------------------- */
/* Split button                                                            */
/* ---------------------------------------------------------------------- */

interface SplitDemoProps {
  content: 'publish' | 'export' | 'save'
  variant: 'primary' | 'secondary' | 'outline'
  size: 'sm' | 'md'
  align: 'start' | 'end'
  disabled: boolean
}

/** Icons by name, so the usage code can import exactly what the demo shows. */
const icons: Record<string, ReactNode> = {
  SentIcon: <HugeiconsIcon icon={SentIcon} aria-hidden />,
  CalendarClockIcon: <HugeiconsIcon icon={CalendarClockIcon} aria-hidden />,
  File02Icon: <HugeiconsIcon icon={File02Icon} aria-hidden />,
  Link02Icon: <HugeiconsIcon icon={Link02Icon} aria-hidden />,
  Delete02Icon: <HugeiconsIcon icon={Delete02Icon} aria-hidden />,
  Download01Icon: <HugeiconsIcon icon={Download01Icon} aria-hidden />,
  FileSpreadsheetIcon: <HugeiconsIcon icon={FileSpreadsheetIcon} aria-hidden />,
  Mail01Icon: <HugeiconsIcon icon={Mail01Icon} aria-hidden />,
  FloppyDiskIcon: <HugeiconsIcon icon={FloppyDiskIcon} aria-hidden />,
}

interface DemoAction {
  label: string
  icon?: string
  description?: string
  destructive?: boolean
  disabled?: boolean
  /** Message shown after the action runs. */
  done: string
}

const splitSets: Record<SplitDemoProps['content'], { label: string; icon: string; done: string; menuLabel: string; actions: Array<DemoAction | null> }> = {
  publish: {
    label: 'Publicar',
    icon: 'SentIcon',
    done: 'Post publicado agora',
    menuLabel: 'Mais opções de publicação',
    actions: [
      { label: 'Agendar publicação', icon: 'CalendarClockIcon', description: 'Escolha o dia e a hora', done: 'Publicação agendada para 18/11, às 9h' },
      { label: 'Salvar como rascunho', icon: 'File02Icon', done: 'Rascunho salvo' },
      { label: 'Copiar link de prévia', icon: 'Link02Icon', done: 'Link de prévia copiado' },
      null,
      { label: 'Descartar alterações', icon: 'Delete02Icon', destructive: true, done: 'Alterações descartadas' },
    ],
  },
  export: {
    label: 'Exportar PDF',
    icon: 'Download01Icon',
    done: 'Relatório exportado em PDF',
    menuLabel: 'Outros formatos de exportação',
    actions: [
      { label: 'Planilha do Excel (.xlsx)', icon: 'FileSpreadsheetIcon', done: 'Relatório exportado em .xlsx' },
      { label: 'Arquivo CSV', icon: 'File02Icon', done: 'Relatório exportado em CSV' },
      { label: 'Enviar por e-mail', icon: 'Mail01Icon', description: 'Para ana.souza@empresa.com.br', done: 'Relatório enviado por e-mail' },
    ],
  },
  save: {
    label: 'Salvar',
    icon: 'FloppyDiskIcon',
    done: 'Cliente salvo',
    menuLabel: 'Mais opções de salvar',
    actions: [
      { label: 'Salvar e cadastrar outro', done: 'Cliente salvo. Formulário pronto para o próximo' },
      { label: 'Salvar e fechar', done: 'Cliente salvo e janela fechada' },
      { label: 'Salvar como modelo', description: 'Disponível no plano Pro', disabled: true, done: '' },
    ],
  },
}

function SplitDemo({ content, variant, size, align, disabled }: SplitDemoProps) {
  const set = splitSets[content]
  const [last, setLast] = useState('')
  return (
    <div className="flex max-w-full flex-col items-center gap-3">
      <SplitButton
        label={set.label}
        icon={icons[set.icon]}
        onClick={() => setLast(set.done)}
        menuLabel={set.menuLabel}
        actions={set.actions.map((a) => (a ? { ...a, icon: a.icon ? icons[a.icon] : undefined, onSelect: () => setLast(a.done) } : null))}
        variant={variant}
        size={size}
        align={align}
        disabled={disabled}
      />
      <p className="text-xs text-fg-subtle" aria-live="polite">
        {last || 'Clique na seta para ver as outras ações'}
      </p>
    </div>
  )
}

export const splitButtonDefinition = defineComponent<SplitDemoProps>({
  id: 'split-button',
  name: 'Botão dividido',
  term: 'Split button',
  description:
    'Botão com duas partes: a ação principal e uma seta que abre um menu com ações parecidas, como agendar ou salvar como rascunho. O menu funciona todo pelo teclado e nunca fica cortado pela página.',
  category: 'buttons',
  tags: ['botão dividido', 'menu de ações', 'publicar', 'exportar', 'teclado', 'split button', 'menu button'],
  addedAt: ADDED,
  files: [{ name: 'SplitButton.tsx', path: 'components/button-group/SplitButton.tsx' }],
  reference: { label: 'WAI-ARIA APG: botão de menu', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/' },
  defaultProps: { content: 'publish', variant: 'primary', size: 'md', align: 'end', disabled: false },
  controls: {
    content: {
      type: 'segmented',
      label: 'Conteúdo',
      options: [
        { value: 'publish', label: 'Publicar' },
        { value: 'export', label: 'Exportar' },
        { value: 'save', label: 'Salvar' },
      ],
    },
    variant: { type: 'segmented', label: 'Estilo', options: options('primary', 'secondary', 'outline') },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md') },
    align: { type: 'segmented', label: 'Alinhar o menu', options: options('start', 'end') },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Publicar', props: {} },
    { name: 'Exportar relatório', props: { content: 'export', variant: 'outline' } },
    { name: 'Salvar cadastro', props: { content: 'save', variant: 'secondary' } },
    { name: 'Pequeno', props: { size: 'sm' } },
    { name: 'Menu alinhado ao início', props: { align: 'start', content: 'export' } },
  ],
  states: [
    { name: 'Padrão', props: {} },
    { name: 'Desativado', props: { disabled: true } },
  ],
  Preview: (props) => <SplitDemo key={props.content} {...props} />,
  usage: (p) => {
    const set = splitSets[p.content]
    const names = [set.icon, ...set.actions.map((a) => a?.icon)].filter((n): n is string => !!n)
    const list = set.actions
      .map((a) => {
        if (!a) return '    null,'
        const parts = [
          `label: '${a.label}'`,
          a.icon ? `icon: <HugeiconsIcon icon={${a.icon}} aria-hidden />` : '',
          a.description ? `description: '${a.description}'` : '',
          a.destructive ? 'destructive: true' : '',
          a.disabled ? 'disabled: true' : '',
          'onSelect: () => {}',
        ]
        return `    { ${parts.filter(Boolean).join(', ')} },`
      })
      .join('\n')
    return (
      `import { HugeiconsIcon } from '@hugeicons/react'\n` +
      `import { ${[...new Set(names)].sort().join(', ')} } from '@hugeicons/core-free-icons'\n` +
      `import { SplitButton } from './SplitButton'\n\n` +
      jsx(
        'SplitButton',
        {
          label: set.label,
          icon: raw(`<HugeiconsIcon icon={${set.icon}} aria-hidden />`),
          onClick: raw('() => {}'),
          menuLabel: set.menuLabel,
          actions: raw(`[\n${list}\n  ]`),
          variant: p.variant,
          size: p.size,
          align: p.align,
          disabled: p.disabled,
        },
        { defaults: { variant: 'primary', size: 'md', align: 'end' }, multiline: true },
      )
    )
  },
  a11y: [
    'São dois botões: a ação principal e a seta, que tem nome próprio (“Mais opções de publicação”), aria-haspopup="menu" e aria-expanded.',
    'Enter, Espaço ou ↓ na seta abrem o menu no primeiro item, e ↑ abre no último. Dentro dele, ↑ ↓ Home End movem, uma letra pula para a ação com essa inicial e Enter executa.',
    'Esc fecha e devolve o foco à seta; Tab fecha e segue para o próximo elemento da página.',
    'O menu abre na camada superior do navegador, então nenhum contêiner com rolagem o corta; sem espaço embaixo, ele abre para cima.',
  ],
})
