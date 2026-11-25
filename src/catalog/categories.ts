import type { IconSvgElement } from '@hugeicons/react'
import {
  AlignHorizontalSpaceAroundIcon,
  AppWindowIcon,
  ArrowDown01Icon,
  ArrowLeftFromLineIcon,
  ArrowRightToLineIcon,
  BookOpen01Icon,
  BrowserIcon,
  Calendar03Icon,
  ChartColumnIcon,
  CheckmarkSquare02Icon,
  CircleDotIcon,
  ColorsIcon,
  Comment01Icon,
  CompassIcon,
  FloppyDiskIcon,
  GridViewIcon,
  HandIcon,
  HierarchyFilesIcon,
  HourglassIcon,
  Image01Icon,
  InboxIcon,
  InformationCircleIcon,
  InputCursorTextIcon,
  Layers01Icon,
  Layout3ColumnIcon,
  ListCollapseIcon,
  Loading03Icon,
  MoreHorizontalCircle01Icon,
  Motion02Icon,
  MousePointerClickIcon,
  Notification01Icon,
  PaintBoardIcon,
  PaintBrush01Icon,
  PanelRightIcon,
  PointerIcon,
  RectangularIcon,
  ScrollIcon,
  ShuffleIcon,
  SparklesIcon,
  TableIcon,
  Tag01Icon,
  TextFontIcon,
  TextIcon,
  ThreeDRotateIcon,
  ToggleOnIcon,
  UnfoldMoreIcon,
  UniversalAccessIcon,
  WavesIcon,
  WebDesign01Icon,
} from '@hugeicons/core-free-icons'

export interface Category {
  id: string
  name: string
  description: string
  icon: IconSvgElement
}

/**
 * A category list that keeps its ids as a union type: a map keyed by
 * ComponentCategoryId (the Markdown profiles, for example) fails the type-check
 * when a new category is missing from it.
 */
const categoryList = <Id extends string>(list: (Category & { id: Id })[]) => list

export const componentCategories = categoryList([
  { id: 'buttons', name: 'Botões', description: 'Ações, botões de ícone e botões de copiar.', icon: RectangularIcon },
  { id: 'inputs', name: 'Campos', description: 'Campos de texto, códigos e mensagens de validação.', icon: InputCursorTextIcon },
  { id: 'date-pickers', name: 'Datas', description: 'Calendários para escolher uma data ou um intervalo.', icon: Calendar03Icon },
  { id: 'forms', name: 'Padrões de formulário', description: 'Alterações não salvas, barras de salvar e o comportamento do formulário como um todo.', icon: FloppyDiskIcon },
  { id: 'selects', name: 'Listas de opções', description: 'Listas para escolher uma opção, com ou sem busca.', icon: UnfoldMoreIcon },
  { id: 'checkboxes', name: 'Caixas de seleção', description: 'Marcar e desmarcar, inclusive o estado parcial.', icon: CheckmarkSquare02Icon },
  { id: 'radio-groups', name: 'Botões de opção', description: 'Uma escolha entre poucas opções.', icon: CircleDotIcon },
  { id: 'switches', name: 'Interruptores', description: 'Ligar e desligar, com efeito imediato.', icon: ToggleOnIcon },
  { id: 'badges', name: 'Selos e avatares', description: 'Rótulos de status, pessoas e presença.', icon: Tag01Icon },
  { id: 'alerts', name: 'Alertas', description: 'Mensagens ligadas a uma parte da página.', icon: InformationCircleIcon },
  { id: 'cards', name: 'Cartões', description: 'Blocos que agrupam conteúdo e indicadores.', icon: GridViewIcon },
  { id: 'modals', name: 'Janelas', description: 'Diálogos que pedem atenção antes de seguir, e confirmações.', icon: BrowserIcon },
  { id: 'drawers', name: 'Painéis laterais', description: 'Painéis que deslizam a partir da borda da tela.', icon: PanelRightIcon },
  { id: 'tooltips', name: 'Dicas', description: 'Textos curtos que aparecem ao passar o mouse ou focar.', icon: Comment01Icon },
  { id: 'popovers', name: 'Balões', description: 'Conteúdo flutuante que não bloqueia a página.', icon: Layers01Icon },
  { id: 'toasts', name: 'Avisos rápidos', description: 'Notificações que somem sozinhas.', icon: Notification01Icon },
  { id: 'tables', name: 'Tabelas', description: 'Dados que você pode ordenar e selecionar.', icon: TableIcon },
  { id: 'tabs', name: 'Abas', description: 'Alternar entre visões relacionadas.', icon: AlignHorizontalSpaceAroundIcon },
  { id: 'accordions', name: 'Acordeões', description: 'Conteúdo que abre e fecha em partes.', icon: ListCollapseIcon },
  { id: 'dropdowns', name: 'Menus suspensos', description: 'Menus de ações que também funcionam pelo teclado.', icon: ArrowDown01Icon },
  { id: 'navigation', name: 'Navegação', description: 'Trilhas, paginação e etapas.', icon: CompassIcon },
  { id: 'loaders', name: 'Carregamento', description: 'Indicadores de carregamento e barras de progresso.', icon: Loading03Icon },
  { id: 'skeletons', name: 'Esqueletos', description: 'Formas que ocupam o lugar do conteúdo enquanto ele carrega.', icon: MousePointerClickIcon },
  { id: 'empty-states', name: 'Estados vazios', description: 'Quando ainda não há nada, e o que fazer em seguida.', icon: InboxIcon },
  { id: 'charts', name: 'Gráficos', description: 'Gráficos em SVG, sem bibliotecas extras.', icon: ChartColumnIcon },
  { id: 'data-display', name: 'Exibição de dados', description: 'Árvores, listas de dados, blocos de código, quadros e carrosséis.', icon: HierarchyFilesIcon },
  { id: 'media', name: 'Mídia', description: 'Imagens e galerias: comparar duas versões, abrir uma foto entre várias.', icon: Image01Icon },
  { id: 'layout', name: 'Estrutura', description: 'Painéis redimensionáveis, áreas de rolagem e molduras de dispositivo.', icon: Layout3ColumnIcon },
])

export type ComponentCategoryId = (typeof componentCategories)[number]['id']

export const animationCategories: Category[] = [
  { id: 'entrance', name: 'Entrada', description: 'Elementos que aparecem na tela.', icon: ArrowRightToLineIcon },
  { id: 'exit', name: 'Saída', description: 'Elementos que saem da tela.', icon: ArrowLeftFromLineIcon },
  { id: 'hover', name: 'Ao passar o mouse', description: 'Respostas quando o cursor passa por cima.', icon: PointerIcon },
  { id: 'click', name: 'Ao clicar', description: 'Respostas ao clicar ou tocar.', icon: HandIcon },
  { id: 'loading', name: 'Carregamento', description: 'Esperas sem duração conhecida.', icon: HourglassIcon },
  { id: 'page', name: 'Troca de página', description: 'A passagem de uma tela para outra.', icon: ShuffleIcon },
  { id: 'text', name: 'Texto', description: 'Letras e palavras em movimento.', icon: TextIcon },
  { id: 'scroll', name: 'Rolagem', description: 'Efeitos ligados à rolagem e ao que entra na tela.', icon: ScrollIcon },
  { id: 'micro', name: 'Microinterações', description: 'Pequenas respostas a cada ação.', icon: SparklesIcon },
  { id: 'depth', name: '3D e profundidade', description: 'Perspectiva, camadas e objetos que giram no espaço.', icon: ThreeDRotateIcon },
  { id: 'ambient', name: 'Fundos e ambiente', description: 'Movimento contínuo e decorativo: faixas e fundos.', icon: WavesIcon },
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
  'Institucional',
] as const

export interface ReferenceCategory {
  id: string
  name: string
  icon?: IconSvgElement
}

export const referenceCategories: ReferenceCategory[] = [
  { id: 'product-ui', name: 'Interface de produto', icon: AppWindowIcon },
  { id: 'design-system', name: 'Sistema de design', icon: PaintBoardIcon },
  { id: '3d', name: 'Efeitos 3D e shaders', icon: ThreeDRotateIcon },
  { id: 'components', name: 'Componentes e blocos', icon: GridViewIcon },
  { id: 'gallery', name: 'Galerias de sites e telas', icon: Image01Icon },
  { id: 'ux', name: 'UX e padrões de interface', icon: CompassIcon },
  { id: 'icons', name: 'Ícones', icon: CircleDotIcon },
  { id: 'images', name: 'Imagens e ilustrações', icon: PaintBrush01Icon },
  { id: 'css', name: 'CSS e desenvolvimento', icon: BrowserIcon },
  { id: 'tools', name: 'Ferramentas', icon: Layers01Icon },
  { id: 'quality', name: 'Desempenho, SEO e acessibilidade', icon: CheckmarkSquare02Icon },
  { id: 'landing', name: 'Página de apresentação', icon: WebDesign01Icon },
  { id: 'motion', name: 'Animação', icon: Motion02Icon },
  { id: 'typography', name: 'Tipografia', icon: TextFontIcon },
  { id: 'color', name: 'Cor', icon: ColorsIcon },
  { id: 'accessibility', name: 'Acessibilidade', icon: UniversalAccessIcon },
  { id: 'documentation', name: 'Documentação', icon: BookOpen01Icon },
  { id: 'illustration', name: 'Ilustração', icon: PaintBrush01Icon },
  { id: 'other', name: 'Outros', icon: MoreHorizontalCircle01Icon },
]

export const findComponentCategory = (id: string) => componentCategories.find((c) => c.id === id)
export const findAnimationCategory = (id: string) => animationCategories.find((c) => c.id === id)
export const findReferenceCategory = (id: string) => referenceCategories.find((c) => c.id === id)
