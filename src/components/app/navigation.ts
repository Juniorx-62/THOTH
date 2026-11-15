import {
  Blocks,
  Code2,
  FlaskConical,
  Gauge,
  BookOpenCheck,
  Lightbulb,
  PanelsTopLeft,
  Palette,
  Settings,
  SlidersHorizontal,
  Star,
  Waypoints,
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
    label: 'Workspace',
    items: [
      { id: 'dashboard', label: 'Dashboard', to: '/', icon: Gauge, shortcut: 'g d', description: 'Overview and recent activity' },
      { id: 'favorites', label: 'Favorites', to: '/favorites', icon: Star, shortcut: 'g f', description: 'Everything you starred' },
    ],
  },
  {
    label: 'Library',
    items: [
      { id: 'components', label: 'Components', to: '/components', icon: Blocks, shortcut: 'g c', description: 'Working components with source' },
      { id: 'playground', label: 'Playground', to: '/playground', icon: SlidersHorizontal, shortcut: 'g p', description: 'Tweak props, states and themes' },
      { id: 'animations', label: 'Animation Lab', to: '/animations', icon: FlaskConical, shortcut: 'g a', description: 'Motion recipes with live controls' },
      { id: 'layouts', label: 'Layouts', to: '/layouts', icon: PanelsTopLeft, shortcut: 'g l', description: 'SaaS and admin page structures' },
      { id: 'guides', label: 'Guides', to: '/guides', icon: BookOpenCheck, shortcut: 'g u', description: 'Cross-component patterns with live examples' },
    ],
  },
  {
    label: 'Systems',
    items: [
      { id: 'design-system', label: 'Design System', to: '/design-system', icon: Palette, shortcut: 'g s', description: 'Tokens: colour, type, space, shape' },
      { id: 'code', label: 'Code Playground', to: '/code', icon: Code2, shortcut: 'g e', description: 'Sandboxed editor with live preview' },
      { id: 'inspiration', label: 'Inspiration', to: '/inspiration', icon: Lightbulb, shortcut: 'g i', description: 'Your saved references' },
      { id: 'sources', label: 'Sources', to: '/sources', icon: Waypoints, shortcut: 'g o', description: 'Reference projects and coverage' },
    ],
  },
]

export const settingsNav: NavItem = {
  id: 'settings',
  label: 'Settings',
  to: '/settings',
  icon: Settings,
  shortcut: 'g ,',
  description: 'Theme, motion and your data',
}

export const allNavItems: NavItem[] = [...navGroups.flatMap((g) => g.items), settingsNav]
