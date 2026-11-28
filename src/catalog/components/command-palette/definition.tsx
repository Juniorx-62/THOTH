import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Add01Icon,
  ChartLineData01Icon,
  FlashIcon,
  Folder01Icon,
  GridViewIcon,
  Home01Icon,
  Image01Icon,
  Logout01Icon,
  Moon02Icon,
  PackageIcon,
  Pdf01Icon,
  Settings01Icon,
  ShoppingBag01Icon,
  UserAdd01Icon,
  UserGroupIcon,
  UserMultipleIcon,
  Xls01Icon,
} from '@hugeicons/core-free-icons'
import { defineComponent } from '../../define'
import { CommandPalette, CommandPaletteTrigger, type CommandGroup, type CommandItem } from './CommandPalette'

/* Demo: the admin of a small online shop. People photos from public/fotos/pessoas (credits in public/fotos/CREDITOS.md). */
const icon = (i: Parameters<typeof HugeiconsIcon>[0]['icon']) => <HugeiconsIcon icon={i} strokeWidth={1.5} aria-hidden />
const avatar = (file: string) => <img src={`/fotos/pessoas/${file}.webp`} alt="" />

const groups: CommandGroup[] = [
  { id: 'pages', label: 'Páginas', icon: icon(GridViewIcon) },
  { id: 'files', label: 'Arquivos', icon: icon(Folder01Icon) },
  { id: 'actions', label: 'Ações', icon: icon(FlashIcon) },
  { id: 'people', label: 'Pessoas', icon: icon(UserGroupIcon) },
]

const items: CommandItem[] = [
  { id: 'home', group: 'pages', label: 'Início', description: 'Resumo do dia e indicadores', icon: icon(Home01Icon), kind: 'Página', keywords: ['painel', 'dashboard', 'home'] },
  { id: 'orders', group: 'pages', label: 'Pedidos', description: 'Acompanhe, fature e envie os pedidos', icon: icon(ShoppingBag01Icon), kind: 'Página', keywords: ['vendas', 'orders'] },
  { id: 'products', group: 'pages', label: 'Produtos', description: 'Estoque, preços e fotos', icon: icon(PackageIcon), kind: 'Página', keywords: ['catálogo', 'estoque', 'products'] },
  { id: 'customers', group: 'pages', label: 'Clientes', description: 'Cadastros e histórico de compras', icon: icon(UserMultipleIcon), kind: 'Página', keywords: ['compradores', 'customers'] },
  { id: 'reports', group: 'pages', label: 'Relatórios', description: 'Vendas por período, canal e produto', icon: icon(ChartLineData01Icon), kind: 'Página', keywords: ['análises', 'métricas', 'reports'] },
  { id: 'settings', group: 'pages', label: 'Configurações', description: 'Loja, pagamentos e entrega', icon: icon(Settings01Icon), kind: 'Página', keywords: ['ajustes', 'preferências', 'settings'] },
  { id: 'report-pdf', group: 'files', label: 'Relatório de novembro.pdf', description: 'Atualizado hoje às 9h', icon: icon(Pdf01Icon), kind: 'Arquivo', keywords: ['vendas'] },
  { id: 'catalog-xlsx', group: 'files', label: 'Catálogo Verão 2027.xlsx', description: 'Planilha · 2,4 MB', icon: icon(Xls01Icon), kind: 'Arquivo', keywords: ['produtos', 'coleção'] },
  { id: 'logo-svg', group: 'files', label: 'Logo Aurora.svg', description: 'Imagem · marca da loja', icon: icon(Image01Icon), kind: 'Arquivo', keywords: ['marca', 'logotipo'] },
  { id: 'new-order', group: 'actions', label: 'Novo pedido', description: 'Abrir um pedido em branco', icon: icon(Add01Icon), kind: 'Comando', shortcut: ['Alt', 'N'], keywords: ['criar', 'venda'] },
  { id: 'invite', group: 'actions', label: 'Convidar pessoa', description: 'Mandar um convite por e-mail', icon: icon(UserAdd01Icon), kind: 'Comando', keywords: ['equipe', 'adicionar', 'invite'] },
  { id: 'theme', group: 'actions', label: 'Alternar tema', description: 'Escuro ou claro', icon: icon(Moon02Icon), kind: 'Comando', keywords: ['modo escuro', 'claro', 'aparência', 'dark', 'light'] },
  { id: 'logout', group: 'actions', label: 'Sair', description: 'Encerrar a sessão', icon: icon(Logout01Icon), kind: 'Comando', keywords: ['logout', 'desconectar'] },
  { id: 'ana', group: 'people', label: 'Ana Souza', description: 'Gerente de vendas', icon: avatar('ana'), kind: 'Pessoa' },
  { id: 'rafael', group: 'people', label: 'Rafael Lima', description: 'Atendimento', icon: avatar('rafael'), kind: 'Pessoa' },
  { id: 'juliana', group: 'people', label: 'Juliana Ribeiro', description: 'Design', icon: avatar('juliana'), kind: 'Pessoa' },
]

interface PaletteDemoProps {
  withGroups: boolean
  hotkey: boolean
  placeholder: string
}

function PaletteDemo({ withGroups, hotkey, placeholder }: PaletteDemoProps) {
  const [open, setOpen] = useState(false)
  const [chosen, setChosen] = useState<string | null>(null)
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <CommandPaletteTrigger onClick={() => setOpen(true)} shortcut={hotkey} />
      <p aria-live="polite" className="min-h-5 text-sm text-fg-muted">
        {chosen ? `Você escolheu: ${chosen}` : hotkey ? 'Clique na busca ou use o atalho.' : 'Clique na busca.'}
      </p>
      <CommandPalette
        items={items}
        groups={withGroups ? groups : []}
        open={open}
        onOpenChange={setOpen}
        onSelect={(item) => setChosen(item.label)}
        hotkey={hotkey}
        placeholder={placeholder}
      />
    </div>
  )
}

export const commandPaletteDefinition = defineComponent<PaletteDemoProps>({
  id: 'command-palette',
  name: 'Paleta de comandos',
  term: 'Command palette',
  description:
    'Uma busca grande, no centro da tela, para ir a qualquer página ou executar uma ação sem tirar as mãos do teclado. Abre com Ctrl K (⌘K no Mac); os grupos saem do campo como bolhas que se separam, como gotas, e filtram os resultados. A busca ignora acentos e também encontra por sinônimos.',
  category: 'dropdowns',
  tags: ['paleta de comandos', 'busca', 'Ctrl K', 'atalhos', 'spotlight', 'combobox', 'cmdk', 'command palette'],
  addedAt: '2026-11-17T19:00:00Z',
  files: [
    { name: 'CommandPalette.tsx', path: 'components/command-palette/CommandPalette.tsx' },
    { name: 'focus.ts', path: 'components/_shared/focus.ts' },
  ],
  reference: { label: '21st.dev: Apple Spotlight (@samitkapoor)', url: 'https://21st.dev/@samitkapoor/components/apple-spotlight' },
  defaultProps: { withGroups: true, hotkey: true, placeholder: 'Buscar' },
  controls: {
    withGroups: { type: 'boolean', label: 'Bolhas de grupo', description: 'Páginas, Arquivos, Ações e Pessoas, ao lado do campo' },
    hotkey: { type: 'boolean', label: 'Atalho Ctrl K', description: 'Nesta página, o atalho abre a paleta da prévia no lugar da busca do THOTH' },
    placeholder: { type: 'text', label: 'Texto do campo vazio' },
  },
  variants: [
    { name: 'Com grupos', props: {} },
    { name: 'Sem grupos', description: 'Só o campo e os resultados', props: { withGroups: false } },
    { name: 'Sem atalho', description: 'Abre só pelo botão', props: { hotkey: false, placeholder: 'O que você procura?' } },
  ],
  Preview: PaletteDemo,
  usage: (p) => `import { useState } from 'react'
import { CommandPalette, CommandPaletteTrigger, type CommandGroup, type CommandItem } from './CommandPalette'

// itens: [{ id, label, description, group, icon, kind, keywords, onSelect }]
// grupos: [{ id, label, icon }] — cada um vira uma bolha que filtra a lista
const [open, setOpen] = useState(false)

<CommandPaletteTrigger onClick={() => setOpen(true)}${p.hotkey ? '' : ' shortcut={false}'} />
<CommandPalette
  items={itens}${p.withGroups ? '\n  groups={grupos}' : ''}
  open={open}
  onOpenChange={setOpen}
  onSelect={(item) => console.log(item.id)}${p.hotkey ? '' : '\n  hotkey={false}'}${p.placeholder !== 'Buscar' ? `\n  placeholder="${p.placeholder}"` : ''}
/>`,
  a11y: [
    'É um diálogo modal nativo (<dialog>): o foco fica dentro dele, o resto da página fica inerte e, ao fechar, o foco volta para o botão que o abriu.',
    'O campo é uma combobox ligada à lista de resultados (role="listbox"). O item destacado é anunciado por aria-activedescendant, sem o foco sair do campo, e o número de resultados é lido numa região viva.',
    'Setas sobem e descem (e dão a volta), Enter executa o item, Esc limpa a busca, depois o filtro e, por fim, fecha. Backspace no campo vazio tira o filtro de grupo.',
    'Cada bolha é um botão de alternância (aria-pressed) com o nome do grupo; ao receber o foco ou o mouse, o nome aparece no campo.',
    'A busca ignora acentos e maiúsculas e também procura nas palavras-chave e na descrição de cada item.',
    'No celular, o campo não recebe o foco ao abrir (o teclado cobriria a tela); um toque no campo começa a busca. As dicas de teclado somem no toque.',
    'Com movimento reduzido, a paleta só aparece e some: sem desfoque, sem bolhas se separando e sem a lista mudando de tamanho.',
  ],
})
