import {
  BookOpen01Icon,
  BulbIcon,
  DashboardSquare01Icon,
  ComponentIcon,
  Home01Icon,
  Idea01Icon,
  LayoutTemplateIcon,
  News01Icon,
  Motion02Icon,
  PaintBoardIcon,
  PaintBrush02Icon,
  Settings01Icon,
  SlidersHorizontalIcon,
  StarIcon,
} from '@hugeicons/core-free-icons'
import type { IconSvgElement } from '@hugeicons/react'

export interface NavItem {
  id: string
  label: string
  to: string
  /** Hugeicons icon data, drawn with <HugeiconsIcon icon={…} />. */
  icon: IconSvgElement
  /** "g x" sequence shortcut. */
  shortcut: string
  description: string
  /** Other pages that belong to this entry and light it in the menu. */
  also?: string[]
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

/**
 * The menu is grouped by what the person is doing: Geral (where am I), Biblioteca (the pieces to
 * take), Ferramentas (where work happens) and Referência (what to look up). The home page reads
 * the same list, so the two never disagree.
 */
export const navGroups: NavGroup[] = [
  {
    label: 'Geral',
    items: [
      { id: 'dashboard', label: 'Início', to: '/', icon: Home01Icon, shortcut: 'g d', description: 'O que é o THOTH, como usar e por onde começar' },
      { id: 'favorites', label: 'Favoritos', to: '/favorites', icon: StarIcon, shortcut: 'g f', description: 'Tudo o que você marcou com estrela' },
    ],
  },
  {
    label: 'Biblioteca',
    items: [
      { id: 'components', label: 'Componentes', to: '/components', also: ['/kit'], icon: ComponentIcon, shortcut: 'g c', description: 'Peças de interface em React ou em HTML puro (Orthos UI), com o código' },
      { id: 'animations', label: 'Animações', to: '/animations', icon: Motion02Icon, shortcut: 'g a', description: 'Efeitos de movimento com controles ao vivo' },
      { id: 'layouts', label: 'Modelos de tela', to: '/layouts', icon: LayoutTemplateIcon, shortcut: 'g l', description: 'Telas completas de sistemas, painéis e lojas' },
    ],
  },
  {
    label: 'Ferramentas',
    items: [
      { id: 'bench', label: 'Bancada', to: '/bench', icon: DashboardSquare01Icon, shortcut: 'g b', description: 'Uma mesa para juntar peças vivas lado a lado' },
      // One screen, two modes: Propriedades (/playground) and Editor de código (/code).
      {
        id: 'playground',
        label: 'Área de testes',
        to: '/playground',
        also: ['/code'],
        icon: SlidersHorizontalIcon,
        shortcut: 'g p',
        description: 'Teste um componente pelas propriedades ou no editor de código, com prévia ao vivo',
      },
      { id: 'studio', label: 'Estúdio de shaders', to: '/studio', icon: PaintBrush02Icon, shortcut: 'g t', description: 'Crie degradês e shaders e teste num site' },
    ],
  },
  {
    label: 'Referência',
    items: [
      { id: 'design-system', label: 'Sistema de design', to: '/design-system', icon: PaintBoardIcon, shortcut: 'g s', description: 'Cores, fontes, espaçamentos, cantos e sombras' },
      { id: 'ideas', label: 'Ideias para…', to: '/ideias', icon: BulbIcon, shortcut: 'g e', description: 'Jeitos de resolver uma tela ou um componente, e quando usar cada um' },
      { id: 'guides', label: 'Guias', to: '/guides', icon: BookOpen01Icon, shortcut: 'g u', description: 'Como combinar componentes, com exemplos ao vivo' },
      { id: 'inspiration', label: 'Inspirações', to: '/inspiration', icon: Idea01Icon, shortcut: 'g i', description: 'Suas referências salvas e a seleção do THOTH' },
      { id: 'news', label: 'Novidades', to: '/novidades', icon: News01Icon, shortcut: 'g n', description: 'As peças na ordem em que chegaram, também em RSS' },
    ],
  },
]

export const settingsNav: NavItem = {
  id: 'settings',
  label: 'Configurações',
  to: '/settings',
  icon: Settings01Icon,
  shortcut: 'g ,',
  description: 'Tema, movimento e seus dados',
}

export const allNavItems: NavItem[] = [...navGroups.flatMap((g) => g.items), settingsNav]
