import type { IconSvgElement } from '@hugeicons/react'
import {
  AlertDiamondIcon,
  AlignHorizontalSpaceAroundIcon,
  AppWindowIcon,
  ArrowDown01Icon,
  ArrowRightToLineIcon,
  BookOpen01Icon,
  BrowserIcon,
  Building03Icon,
  Calendar03Icon,
  ChartColumnIcon,
  ChartLineData01Icon,
  CheckmarkSquare02Icon,
  CircleDotIcon,
  ColorsIcon,
  CompassIcon,
  FormIcon,
  GridViewIcon,
  HandIcon,
  HierarchyFilesIcon,
  HourglassIcon,
  Image01Icon,
  InformationCircleIcon,
  InputCursorTextIcon,
  Layers01Icon,
  Layout3ColumnIcon,
  LayoutTopIcon,
  Loading03Icon,
  Login01Icon,
  Menu01Icon,
  MessageMultiple01Icon,
  MoreHorizontalCircle01Icon,
  Motion02Icon,
  PaintBoardIcon,
  PaintBrush01Icon,
  PointerIcon,
  RectangularIcon,
  ScrollIcon,
  Settings01Icon,
  ShoppingCart01Icon,
  ShuffleIcon,
  SidebarLeftIcon,
  SparklesIcon,
  TableIcon,
  Tag01Icon,
  TextColorIcon,
  TextFontIcon,
  TextIcon,
  ThreeDRotateIcon,
  UnfoldMoreIcon,
  UniversalAccessIcon,
  UserGroupIcon,
  WavesIcon,
  WebDesign01Icon,
} from '@hugeicons/core-free-icons'

export interface Category {
  id: string
  name: string
  description: string
  icon: IconSvgElement
  /**
   * Ids of the pieces, in the order they are shown inside the category (ADR 0024).
   * The ones that are missing come after, in the order of the registry; "Todos"
   * follows the order of the categories and, inside each, this one.
   */
  order?: string[]
}

/**
 * A category list that keeps its ids as a union type: a map keyed by
 * ComponentCategoryId (the Markdown profiles, for example) fails the type-check
 * when a new category is missing from it.
 */
const categoryList = <Id extends string>(list: (Category & { id: Id })[]) => list

export const componentCategories = categoryList([
  {
    id: 'buttons',
    name: 'Botões',
    description: 'Ações, botões de ícone, de copiar e de confirmar.',
    icon: RectangularIcon,
    order: ['button', 'button-group', 'copy-button', 'split-button', 'generate-button', 'hold-button', 'slide-confirm', 'speed-dial', 'drag-ball'],
  },
  {
    id: 'inputs',
    name: 'Campos e formulários',
    description: 'Campos de texto e de código, envio de arquivos, assinatura e a barra de salvar.',
    icon: InputCursorTextIcon,
    order: [
      'text-field',
      'password-field',
      'number-field',
      'money-input',
      'mask-input',
      'phone-field',
      'otp-input',
      'input-group',
      'label-input',
      'editable',
      'dropzone',
      'signature-pad',
      'save-bar',
    ],
  },
  {
    id: 'selects',
    name: 'Listas de opções',
    description: 'Listas para escolher uma opção, com ou sem busca.',
    icon: UnfoldMoreIcon,
    order: ['select', 'combobox', 'tag-input', 'asset-swap'],
  },
  {
    id: 'date-pickers',
    name: 'Seletores de valor',
    description: 'Datas, horas, cores, notas e faixas: escolher um valor sem digitar.',
    icon: Calendar03Icon,
    order: ['date-picker', 'time-field', 'wheel-picker', 'slider', 'color-picker', 'rating'],
  },
  {
    id: 'checkboxes',
    name: 'Caixas de seleção',
    description: 'Marcar e desmarcar, inclusive o estado parcial.',
    icon: CheckmarkSquare02Icon,
    order: ['checkbox', 'checkbox-group', 'checklist'],
  },
  {
    id: 'radio-groups',
    name: 'Opções e interruptores',
    description: 'Uma escolha entre poucas opções, e ligar ou desligar com efeito imediato.',
    icon: CircleDotIcon,
    order: ['radio-group', 'switch', 'segmented-control', 'toggle-group', 'choice-cards', 'theme-picker'],
  },
  {
    id: 'alerts',
    name: 'Alertas e avisos',
    description: 'Mensagens ligadas a uma parte da página, avisos que somem sozinhos, faixas e a central de notificações.',
    icon: InformationCircleIcon,
    order: ['alert', 'toast', 'banner-queue', 'notification-center'],
  },
  {
    id: 'modals',
    name: 'Janelas e painéis',
    description: 'Diálogos que pedem atenção antes de seguir, confirmações e painéis que deslizam a partir da borda.',
    icon: BrowserIcon,
    order: ['dialog', 'confirm', 'drawer'],
  },
  {
    id: 'popovers',
    name: 'Dicas e balões',
    description: 'Textos curtos ao passar o mouse e conteúdo flutuante que não bloqueia a página.',
    icon: Layers01Icon,
    order: ['tooltip', 'popover', 'hover-card'],
  },
  {
    id: 'dropdowns',
    name: 'Menus e comandos',
    description: 'Menus de ações e a paleta de comandos, também pelo teclado.',
    icon: ArrowDown01Icon,
    order: ['dropdown-menu', 'context-menu', 'command-palette'],
  },
  {
    id: 'tabs',
    name: 'Abas e acordeões',
    description: 'Alternar entre visões relacionadas e abrir e fechar conteúdo em partes.',
    icon: AlignHorizontalSpaceAroundIcon,
    order: ['tabs', 'expandable-tabs', 'accordion', 'folding-bill'],
  },
  {
    id: 'navigation',
    name: 'Navegação',
    description: 'Trilhas, paginação, menus de navegação, etapas e tours.',
    icon: CompassIcon,
    order: ['breadcrumbs-pagination', 'stepper', 'navigation-menu', 'sidebar', 'table-of-contents', 'step-player', 'guided-tour'],
  },
  {
    id: 'cards',
    name: 'Cartões',
    description: 'Blocos que agrupam conteúdo e indicadores, e pilhas de cartões.',
    icon: GridViewIcon,
    order: ['card', 'stat-card', 'soft-surface', 'news-stack', 'task-stack', 'scratch-reveal'],
  },
  {
    id: 'tables',
    name: 'Tabelas e listas',
    description: 'Dados para ordenar e selecionar, ações em lote e listas de rótulo e valor.',
    icon: TableIcon,
    order: ['data-table', 'filter-bar', 'action-bar', 'data-list'],
  },
  {
    id: 'data-display',
    name: 'Exibição de dados',
    description: 'Blocos de código, árvores, quadros, carrosséis, linhas do tempo e medidores.',
    icon: HierarchyFilesIcon,
    order: ['code-block', 'tree-view', 'kanban', 'carousel', 'timeline', 'kbd', 'context-meter', 'pull-to-refresh', 'action-node'],
  },
  {
    id: 'badges',
    name: 'Selos e avatares',
    description: 'Rótulos de status, pessoas e presença.',
    icon: Tag01Icon,
    order: ['status-badge', 'avatar', 'overflow-list'],
  },
  {
    id: 'loaders',
    name: 'Carregamento e estados vazios',
    description: 'Indicadores, barras de progresso, esqueletos e a tela de quando ainda não há nada.',
    icon: Loading03Icon,
    order: ['spinner', 'progress', 'progress-ring', 'skeleton', 'empty-state'],
  },
  {
    id: 'charts',
    name: 'Gráficos',
    description: 'Gráficos em SVG, sem bibliotecas extras.',
    icon: ChartColumnIcon,
    order: ['bar-chart', 'line-chart', 'donut-chart', 'radar-chart', 'activity-heatmap', 'globe'],
  },
  {
    id: 'media',
    name: 'Mídia',
    description: 'Imagens e galerias, códigos QR e os controles de áudio e vídeo.',
    icon: Image01Icon,
    order: ['compare-slider', 'image-accordion', 'photo-cropper', 'qr-code', 'time-scrubber', 'volume-control', 'mesh-gradient'],
  },
  {
    id: 'messaging',
    name: 'Conversa e mensagens',
    description: 'Balões de conversa, reações, mensagens de voz, o campo de prompt e a barra de chamada.',
    icon: MessageMultiple01Icon,
    order: ['chat-bubble', 'prompt-input', 'emoji-reactions', 'voice-note', 'huddle-bar'],
  },
  {
    id: 'layout',
    name: 'Estrutura e molduras',
    description: 'Painéis redimensionáveis, áreas de rolagem e molduras de proporção e de dispositivo.',
    icon: Layout3ColumnIcon,
    order: ['resizable', 'scroll-area', 'device-frame', 'aspect-frame'],
  },
])

export type ComponentCategoryId = (typeof componentCategories)[number]['id']

export const animationCategories: Category[] = [
  {
    id: 'entrance',
    name: 'Entrada e saída',
    description: 'Elementos que aparecem na tela e elementos que saem dela.',
    icon: ArrowRightToLineIcon,
    order: ['fade-up', 'scale-in', 'slide-in', 'stagger-list', 'masonry', 'fade-out', 'collapse-remove', 'swipe-dismiss'],
  },
  {
    id: 'hover',
    name: 'Ao passar o mouse',
    description: 'Respostas quando o cursor passa por cima.',
    icon: PointerIcon,
    order: [
      'hover-lift',
      'underline-grow',
      'spotlight',
      'magnetic-button',
      'sticky-cursor',
      'glare-hover',
      'glass-surface',
      'mask-reveal',
      'pixel-transition',
      'dock-magnify',
      'magnifier-lens',
      'dot-grid',
      'target-cursor',
      'chroma-grid',
      'magic-bento',
      'pixel-card',
    ],
  },
  {
    id: 'click',
    name: 'Ao clicar',
    description: 'Respostas ao clicar ou tocar.',
    icon: HandIcon,
    order: ['press-scale', 'ripple', 'like-burst', 'confetti-burst', 'click-spark', 'card-stack', 'stateful-button', 'hold-to-confirm', 'theme-reveal', 'folder', 'dynamic-island'],
  },
  {
    id: 'menus',
    name: 'Menus e navegação',
    description: 'Menus que abrem, barras de navegação e o botão que vira X.',
    icon: Menu01Icon,
    order: ['gooey-nav', 'staggered-menu', 'card-nav', 'flowing-menu', 'morph-menu'],
  },
  {
    id: 'micro',
    name: 'Microinterações',
    description: 'Pequenas respostas a cada ação.',
    icon: SparklesIcon,
    order: ['check-draw', 'icon-swap', 'badge-bump', 'elastic-slider', 'spring-switch'],
  },
  {
    id: 'loading',
    name: 'Carregamento',
    description: 'Esperas sem duração conhecida.',
    icon: HourglassIcon,
    order: ['dots-wave', 'skeleton-shimmer', 'sonar', 'symbol-draw', 'stylus-loader', 'long-wait'],
  },
  {
    id: 'page',
    name: 'Troca de página',
    description: 'A passagem de uma tela para outra.',
    icon: ShuffleIcon,
    order: ['directional-page', 'shared-element'],
  },
  {
    id: 'scroll',
    name: 'Rolagem',
    description: 'Efeitos ligados à rolagem e ao que entra na tela.',
    icon: ScrollIcon,
    order: ['scroll-reveal', 'scroll-progress', 'scroll-text-reveal', 'progressive-blur', 'animated-list', 'infinite-scroll', 'scroll-stack', 'container-scroll', 'velocity-marquee'],
  },
  {
    id: 'text',
    name: 'Texto: entrada e troca',
    description: 'Letras e palavras que aparecem, trocam e se movem.',
    icon: TextIcon,
    order: [
      'word-reveal',
      'typewriter',
      'text-scramble',
      'fold-text',
      'flip-words',
      'focus-words',
      'falling-words',
      'letter-shuffle',
      'split-flap',
      'number-counter',
      'number-roll',
      'highlighter-draw',
    ],
  },
  {
    id: 'text-style',
    name: 'Texto: estilos e efeitos',
    description: 'Letras com brilho, contorno, profundidade, partículas e reação ao mouse.',
    icon: TextColorIcon,
    order: [
      'gradient-text',
      'text-shimmer',
      'sparkles-text',
      'glitch-text',
      'stroke-text',
      'outline-letters',
      'echo-text',
      'depth-text',
      'fuzzy-text',
      'warp-text',
      'curved-text',
      'circular-text',
      'text-trail',
      'ascii-text',
      'particle-text',
      'reactive-letters',
    ],
  },
  {
    id: 'depth',
    name: '3D e profundidade',
    description: 'Perspectiva, camadas e objetos que giram no espaço.',
    icon: ThreeDRotateIcon,
    order: [
      'tilt-3d',
      'flip-card',
      'cube-3d',
      'depth-parallax',
      'button-3d',
      'holo-card',
      'fan-cards',
      'page-turn',
      'ring-carousel',
      'tag-sphere',
      'dome-gallery',
      'orbit-images',
      'flying-posters',
      'cube-grid',
      'thoth-mascot',
    ],
  },
  {
    id: 'ambient',
    name: 'Fundos e ambiente',
    description: 'Movimento contínuo e decorativo: faixas e fundos.',
    icon: WavesIcon,
    order: ['marquee', 'logo-loop', 'path-marquee', 'border-beam', 'star-border', 'animated-beam', 'flickering-grid'],
  },
]

/** The animations whose demo is a line of text (centred in the card and on the page). */
export const isTextAnimation = (category: string) => category === 'text' || category === 'text-style'

/**
 * Screen models. A layout's `category` is the name shown on the page (so the id here is the
 * name itself); the list gives the order of the categories and, inside each, of the screens.
 */
const layoutCategory = (name: string, description: string, icon: IconSvgElement, order: string[]): Category => ({ id: name, name, description, icon, order })

export const layoutCategories: Category[] = [
  layoutCategory('Estrutura de aplicativo', 'O esqueleto do aplicativo: barra lateral, lista e detalhe, caixa de entrada e documentação.', SidebarLeftIcon, [
    'app-shell',
    'master-detail',
    'helpdesk-inbox',
    'docs-page',
    'record-detail',
  ]),
  layoutCategory('Painéis e análises', 'Visão geral com indicadores e relatórios para ler e comparar números.', ChartLineData01Icon, ['dashboard-overview', 'analytics-report']),
  layoutCategory('Entrada e cadastro', 'Entrar, criar conta e recuperar o acesso.', Login01Icon, ['auth-split', 'auth-screens']),
  layoutCategory('Conta e configurações', 'Configurações, perfil e o fim da assinatura.', Settings01Icon, ['settings', 'profile', 'profile-cards', 'cancel-subscription']),
  layoutCategory('Usuários e permissões', 'Gerenciar pessoas, o que cada uma pode fazer e as tabelas de administração.', UserGroupIcon, [
    'user-management',
    'permissions-matrix',
    'admin-table',
  ]),
  layoutCategory('Formulários e etapas', 'Cadastros em várias etapas e os primeiros passos de um produto.', FormIcon, ['multi-step-form', 'onboarding-checklist']),
  layoutCategory('Produtividade e agenda', 'Quadro de tarefas, calendário do mês e agendamento.', Calendar03Icon, ['task-board', 'month-calendar', 'booking']),
  layoutCategory('Loja', 'Da vitrine ao pedido: catálogo, produto, pagamento, histórico e planos.', ShoppingCart01Icon, [
    'storefront-sections',
    'product-page',
    'checkout',
    'order-history',
    'pricing',
    'pricing-plans',
  ]),
  layoutCategory(
    'Páginas de apresentação',
    'A página de apresentação inteira e as seções que a formam: topo, benefícios, provas, perguntas e chamada final.',
    WebDesign01Icon,
    [
      'landing-page',
      'hero-sections',
      'logo-sections',
      'feature-sections',
      'how-it-works-sections',
      'bento-grid',
      'bento-tiles',
      'integrations-directory',
      'social-proof-sections',
      'testimonials',
      'stats-sections',
      'comparison-sections',
      'faq-sections',
      'cta-sections',
    ],
  ),
  layoutCategory('Cabeçalho, rodapé e captação', 'Barras de navegação, rodapés, avisos do site e formulários de inscrição.', LayoutTopIcon, [
    'navigation-bars',
    'announcement-banners',
    'footer-sections',
    'newsletter-signup',
    'waitlist-signup',
    'download-sections',
  ]),
  layoutCategory('Institucional', 'Quem somos, equipe, vagas, contato, blog, novidades e galerias.', Building03Icon, [
    'about-sections',
    'team-sections',
    'careers-sections',
    'timeline-sections',
    'contact-sections',
    'blog-sections',
    'changelog-sections',
    'showcase-sections',
    'photo-gallery',
  ]),
  layoutCategory('Estados da tela', 'Páginas de erro e de página não encontrada.', AlertDiamondIcon, ['error-pages', 'not-found-pages']),
]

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
