import {
  Blocks,
  BookOpenCheck,
  Code2,
  FileCode2,
  FlaskConical,
  Gauge,
  Lightbulb,
  PanelsTopLeft,
  Palette,
  Settings,
  SlidersHorizontal,
  Star,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  id: string
  label: string
  to: string
  icon: LucideIcon
  /** "g x" sequence shortcut. */
  shortcut: string
  description: string
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const navGroups: NavGroup[] = [
  {
    label: 'Geral',
    items: [
      { id: 'dashboard', label: 'Início', to: '/', icon: Gauge, shortcut: 'g d', description: 'O que é o THOTH, como usar e por onde começar' },
      { id: 'favorites', label: 'Favoritos', to: '/favorites', icon: Star, shortcut: 'g f', description: 'Tudo o que você marcou com estrela' },
    ],
  },
  {
    label: 'Biblioteca',
    items: [
      { id: 'components', label: 'Componentes', to: '/components', icon: Blocks, shortcut: 'g c', description: 'Peças de interface em React, com o código-fonte' },
      { id: 'kit', label: 'Kit HTML', to: '/kit', icon: FileCode2, shortcut: 'g k', description: 'Componentes em HTML, CSS e JS puro, sem instalar nada' },
      { id: 'animations', label: 'Animações', to: '/animations', icon: FlaskConical, shortcut: 'g a', description: 'Efeitos de movimento com controles ao vivo' },
      { id: 'layouts', label: 'Modelos de tela', to: '/layouts', icon: PanelsTopLeft, shortcut: 'g l', description: 'Telas completas de sistemas, painéis e lojas' },
      { id: 'guides', label: 'Guias', to: '/guides', icon: BookOpenCheck, shortcut: 'g u', description: 'Como combinar componentes, com exemplos ao vivo' },
    ],
  },
  {
    label: 'Ferramentas',
    items: [
      { id: 'playground', label: 'Área de testes', to: '/playground', icon: SlidersHorizontal, shortcut: 'g p', description: 'Mude as propriedades de um componente e veja na hora' },
      { id: 'code', label: 'Editor de código', to: '/code', icon: Code2, shortcut: 'g e', description: 'Escreva e rode código com prévia ao vivo' },
      { id: 'design-system', label: 'Sistema de design', to: '/design-system', icon: Palette, shortcut: 'g s', description: 'Cores, fontes, espaçamentos, cantos e sombras' },
      { id: 'inspiration', label: 'Inspirações', to: '/inspiration', icon: Lightbulb, shortcut: 'g i', description: 'Sites e referências que você salvou' },
    ],
  },
]

export const settingsNav: NavItem = {
  id: 'settings',
  label: 'Configurações',
  to: '/settings',
  icon: Settings,
  shortcut: 'g ,',
  description: 'Tema, movimento e seus dados',
}

export const allNavItems: NavItem[] = [...navGroups.flatMap((g) => g.items), settingsNav]
