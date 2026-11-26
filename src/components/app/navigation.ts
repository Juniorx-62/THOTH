import {
  Archive01Icon,
  Book02Icon,
  BookOpen01Icon,
  MagicWand01Icon,
  DashboardSquare01Icon,
  ComponentIcon,
  Globe02Icon,
  Home01Icon,
  HtmlFile01Icon,
  Idea01Icon,
  LayoutTemplateIcon,
  Motion02Icon,
  PaintBoardIcon,
  PaintBrush02Icon,
  Settings01Icon,
  SlidersHorizontalIcon,
  SourceCodeIcon,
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
      { id: 'components', label: 'Componentes', to: '/components', icon: ComponentIcon, shortcut: 'g c', description: 'Peças de interface em React, com o código-fonte' },
      { id: 'kit', label: 'Kit HTML', to: '/kit', icon: HtmlFile01Icon, shortcut: 'g k', description: 'Componentes em HTML, CSS e JS puro, sem instalar nada' },
      { id: 'animations', label: 'Animações', to: '/animations', icon: Motion02Icon, shortcut: 'g a', description: 'Efeitos de movimento com controles ao vivo' },
      { id: 'layouts', label: 'Modelos de tela', to: '/layouts', icon: LayoutTemplateIcon, shortcut: 'g l', description: 'Telas completas de sistemas, painéis e lojas' },
      { id: 'sites', label: 'Modelos de site', to: '/sites', icon: Globe02Icon, shortcut: 'g w', description: 'Sites inteiros prontos, com mapa de páginas e checklist' },
    ],
  },
  {
    label: 'Ferramentas',
    items: [
      { id: 'bench', label: 'Bancada', to: '/bench', icon: DashboardSquare01Icon, shortcut: 'g b', description: 'Uma mesa para juntar peças vivas lado a lado' },
      { id: 'playground', label: 'Área de testes', to: '/playground', icon: SlidersHorizontalIcon, shortcut: 'g p', description: 'Mude as propriedades de um componente e veja na hora' },
      { id: 'code', label: 'Editor de código', to: '/code', icon: SourceCodeIcon, shortcut: 'g e', description: 'Escreva e rode código com prévia ao vivo' },
      { id: 'studio', label: 'Estúdio de shaders', to: '/studio', icon: PaintBrush02Icon, shortcut: 'g t', description: 'Crie degradês e shaders e teste num site' },
      { id: 'prompts', label: 'Central de Prompts', to: '/prompts', icon: MagicWand01Icon, shortcut: 'g m', description: 'Modelos de prompt com variáveis e versões salvas' },
    ],
  },
  {
    label: 'Referência',
    items: [
      { id: 'design-system', label: 'Sistema de design', to: '/design-system', icon: PaintBoardIcon, shortcut: 'g s', description: 'Cores, fontes, espaçamentos, cantos e sombras' },
      { id: 'guides', label: 'Guias', to: '/guides', icon: BookOpen01Icon, shortcut: 'g u', description: 'Como combinar componentes, com exemplos ao vivo' },
      { id: 'docs', label: 'Documentação', to: '/docs', icon: Book02Icon, shortcut: 'g o', description: 'A documentação do projeto, com busca' },
      { id: 'inspiration', label: 'Inspirações', to: '/inspiration', icon: Idea01Icon, shortcut: 'g i', description: 'Sites e referências que você salvou' },
      { id: 'recovery', label: 'Recuperados', to: '/recovery', icon: Archive01Icon, shortcut: 'g r', description: 'Peças removidas do catálogo, guardadas como referência' },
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
