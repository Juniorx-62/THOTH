import {
  AlignHorizontalSpaceAround,
  AppWindow,
  BarChart3,
  Bell,
  ChevronsUpDown,
  CircleDot,
  Compass,
  Inbox,
  Layers,
  ListCollapse,
  Loader,
  MessageSquare,
  MousePointerClick,
  PanelRight,
  RectangleHorizontal,
  SquareCheck,
  Table2,
  TextCursorInput,
  ToggleRight,
  ChevronDown,
  LayoutGrid,
  ArrowRightToLine,
  ArrowLeftFromLine,
  Hand,
  Pointer,
  Hourglass,
  Shuffle,
  Type,
  ScrollText,
  Sparkles,
  CalendarDays,
  Save,
  Tag,
  Info,
  Waves,
  Columns3,
  FolderTree,
  type LucideIcon,
} from 'lucide-react'

export interface Category {
  id: string
  name: string
  description: string
  icon: LucideIcon
}

export const componentCategories: Category[] = [
  { id: 'buttons', name: 'Botões', description: 'Ações, botões de ícone e botões de copiar.', icon: RectangleHorizontal },
  { id: 'inputs', name: 'Campos', description: 'Campos de texto, códigos e mensagens de validação.', icon: TextCursorInput },
  { id: 'date-pickers', name: 'Datas', description: 'Calendários para escolher uma data ou um intervalo.', icon: CalendarDays },
  { id: 'forms', name: 'Padrões de formulário', description: 'Alterações não salvas, barras de salvar e o comportamento do formulário como um todo.', icon: Save },
  { id: 'selects', name: 'Listas de opções', description: 'Listas para escolher uma opção, com ou sem busca.', icon: ChevronsUpDown },
  { id: 'checkboxes', name: 'Caixas de seleção', description: 'Marcar e desmarcar, inclusive o estado parcial.', icon: SquareCheck },
  { id: 'radio-groups', name: 'Botões de opção', description: 'Uma escolha entre poucas opções.', icon: CircleDot },
  { id: 'switches', name: 'Interruptores', description: 'Ligar e desligar, com efeito imediato.', icon: ToggleRight },
  { id: 'badges', name: 'Selos e avatares', description: 'Rótulos de status, pessoas e presença.', icon: Tag },
  { id: 'alerts', name: 'Alertas', description: 'Mensagens ligadas a uma parte da página.', icon: Info },
  { id: 'cards', name: 'Cartões', description: 'Blocos que agrupam conteúdo e indicadores.', icon: LayoutGrid },
  { id: 'modals', name: 'Janelas', description: 'Diálogos que pedem atenção antes de seguir, e confirmações.', icon: AppWindow },
  { id: 'drawers', name: 'Painéis laterais', description: 'Painéis que deslizam a partir da borda da tela.', icon: PanelRight },
  { id: 'tooltips', name: 'Dicas', description: 'Textos curtos que aparecem ao passar o mouse ou focar.', icon: MessageSquare },
  { id: 'popovers', name: 'Balões', description: 'Conteúdo flutuante que não bloqueia a página.', icon: Layers },
  { id: 'toasts', name: 'Avisos rápidos', description: 'Notificações que somem sozinhas.', icon: Bell },
  { id: 'tables', name: 'Tabelas', description: 'Dados que você pode ordenar e selecionar.', icon: Table2 },
  { id: 'tabs', name: 'Abas', description: 'Alternar entre visões relacionadas.', icon: AlignHorizontalSpaceAround },
  { id: 'accordions', name: 'Acordeões', description: 'Conteúdo que abre e fecha em partes.', icon: ListCollapse },
  { id: 'dropdowns', name: 'Menus suspensos', description: 'Menus de ações que também funcionam pelo teclado.', icon: ChevronDown },
  { id: 'navigation', name: 'Navegação', description: 'Trilhas, paginação e etapas.', icon: Compass },
  { id: 'loaders', name: 'Carregamento', description: 'Indicadores de carregamento e barras de progresso.', icon: Loader },
  { id: 'skeletons', name: 'Esqueletos', description: 'Formas que ocupam o lugar do conteúdo enquanto ele carrega.', icon: MousePointerClick },
  { id: 'empty-states', name: 'Estados vazios', description: 'Quando ainda não há nada, e o que fazer em seguida.', icon: Inbox },
  { id: 'charts', name: 'Gráficos', description: 'Gráficos em SVG, sem bibliotecas extras.', icon: BarChart3 },
  { id: 'data-display', name: 'Exibição de dados', description: 'Árvores, listas de dados, blocos de código, quadros e carrosséis.', icon: FolderTree },
  { id: 'layout', name: 'Estrutura', description: 'Painéis redimensionáveis, áreas de rolagem e molduras de dispositivo.', icon: Columns3 },
]

export const animationCategories: Category[] = [
  { id: 'entrance', name: 'Entrada', description: 'Elementos que aparecem na tela.', icon: ArrowRightToLine },
  { id: 'exit', name: 'Saída', description: 'Elementos que saem da tela.', icon: ArrowLeftFromLine },
  { id: 'hover', name: 'Ao passar o mouse', description: 'Respostas quando o cursor passa por cima.', icon: Pointer },
  { id: 'click', name: 'Ao clicar', description: 'Respostas ao clicar ou tocar.', icon: Hand },
  { id: 'loading', name: 'Carregamento', description: 'Esperas sem duração conhecida.', icon: Hourglass },
  { id: 'page', name: 'Troca de página', description: 'A passagem de uma tela para outra.', icon: Shuffle },
  { id: 'text', name: 'Texto', description: 'Letras e palavras em movimento.', icon: Type },
  { id: 'scroll', name: 'Rolagem', description: 'Efeitos ligados à rolagem e ao que entra na tela.', icon: ScrollText },
  { id: 'micro', name: 'Microinterações', description: 'Pequenas respostas a cada ação.', icon: Sparkles },
  { id: 'ambient', name: 'Fundos e ambiente', description: 'Movimento contínuo e decorativo: faixas e fundos.', icon: Waves },
]

export const layoutCategories = [
  'Painéis',
  'Configurações',
  'Usuários',
  'Formulários',
  'Entrada e cadastro',
  'Tabelas administrativas',
  'Permissões',
  'Primeiros passos',
  'Perfil',
  'Análises',
  'Estrutura de aplicativo',
  'Lista e detalhe',
  'Loja',
  'Estados da tela',
  'Marketing',
  'Produtividade',
  'Conta e assinatura',
  'Agendamento',
  'Atendimento',
] as const

export interface ReferenceCategory {
  id: string
  name: string
}

export const referenceCategories: ReferenceCategory[] = [
  { id: 'product-ui', name: 'Interface de produto' },
  { id: 'design-system', name: 'Sistema de design' },
  { id: 'landing', name: 'Página de apresentação' },
  { id: 'motion', name: 'Animação' },
  { id: 'typography', name: 'Tipografia' },
  { id: 'color', name: 'Cor' },
  { id: 'accessibility', name: 'Acessibilidade' },
  { id: 'documentation', name: 'Documentação' },
  { id: 'illustration', name: 'Ilustração' },
  { id: 'other', name: 'Outros' },
]

export const findComponentCategory = (id: string) => componentCategories.find((c) => c.id === id)
export const findAnimationCategory = (id: string) => animationCategories.find((c) => c.id === id)
export const findReferenceCategory = (id: string) => referenceCategories.find((c) => c.id === id)
