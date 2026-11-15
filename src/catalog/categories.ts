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
  type LucideIcon,
} from 'lucide-react'

export interface Category {
  id: string
  name: string
  description: string
  icon: LucideIcon
}

export const componentCategories: Category[] = [
  { id: 'buttons', name: 'Buttons', description: 'Actions, icon buttons and copy controls.', icon: RectangleHorizontal },
  { id: 'inputs', name: 'Inputs', description: 'Text fields, codes and validation states.', icon: TextCursorInput },
  { id: 'date-pickers', name: 'Date Pickers', description: 'Calendars, single dates and ranges.', icon: CalendarDays },
  { id: 'forms', name: 'Form Patterns', description: 'Dirty state, save bars and form-level behaviour.', icon: Save },
  { id: 'selects', name: 'Selects', description: 'Listboxes and searchable comboboxes.', icon: ChevronsUpDown },
  { id: 'checkboxes', name: 'Checkboxes', description: 'Binary and indeterminate choices.', icon: SquareCheck },
  { id: 'radio-groups', name: 'Radio Groups', description: 'Single choice from a small set.', icon: CircleDot },
  { id: 'switches', name: 'Switches', description: 'Instant on/off settings.', icon: ToggleRight },
  { id: 'badges', name: 'Badges & Avatars', description: 'Status labels, people and presence.', icon: Tag },
  { id: 'alerts', name: 'Alerts', description: 'Inline messages tied to part of a page.', icon: Info },
  { id: 'cards', name: 'Cards', description: 'Containers for grouped content and KPIs.', icon: LayoutGrid },
  { id: 'modals', name: 'Modals', description: 'Blocking dialogs and confirmations.', icon: AppWindow },
  { id: 'drawers', name: 'Drawers', description: 'Edge-anchored panels.', icon: PanelRight },
  { id: 'tooltips', name: 'Tooltips', description: 'Short labels on hover and focus.', icon: MessageSquare },
  { id: 'popovers', name: 'Popovers', description: 'Non-modal floating content.', icon: Layers },
  { id: 'toasts', name: 'Toasts', description: 'Transient notifications.', icon: Bell },
  { id: 'tables', name: 'Tables', description: 'Sortable, selectable data.', icon: Table2 },
  { id: 'tabs', name: 'Tabs', description: 'Switch between related views.', icon: AlignHorizontalSpaceAround },
  { id: 'accordions', name: 'Accordions', description: 'Progressive disclosure.', icon: ListCollapse },
  { id: 'dropdowns', name: 'Dropdowns', description: 'Action menus with keyboard support.', icon: ChevronDown },
  { id: 'navigation', name: 'Navigation', description: 'Breadcrumbs, pagination, steppers.', icon: Compass },
  { id: 'loaders', name: 'Loaders', description: 'Spinners and progress.', icon: Loader },
  { id: 'skeletons', name: 'Skeletons', description: 'Content placeholders while loading.', icon: MousePointerClick },
  { id: 'empty-states', name: 'Empty States', description: 'Nothing here yet — and what to do next.', icon: Inbox },
  { id: 'charts', name: 'Charts', description: 'Dependency-free SVG charts.', icon: BarChart3 },
]

export const animationCategories: Category[] = [
  { id: 'entrance', name: 'Entrance', description: 'Elements arriving on screen.', icon: ArrowRightToLine },
  { id: 'exit', name: 'Exit', description: 'Elements leaving the screen.', icon: ArrowLeftFromLine },
  { id: 'hover', name: 'Hover Effects', description: 'Responses to pointer hover.', icon: Pointer },
  { id: 'click', name: 'Click Interactions', description: 'Feedback on press and tap.', icon: Hand },
  { id: 'loading', name: 'Loading', description: 'Indeterminate waiting states.', icon: Hourglass },
  { id: 'page', name: 'Page Transitions', description: 'Moving between views.', icon: Shuffle },
  { id: 'text', name: 'Text', description: 'Typography in motion.', icon: Type },
  { id: 'scroll', name: 'Scroll', description: 'Scroll-linked and in-view reveals.', icon: ScrollText },
  { id: 'micro', name: 'Microinteractions', description: 'Small moments of feedback.', icon: Sparkles },
  { id: 'ambient', name: 'Ambient', description: 'Continuous, decorative motion: strips and backgrounds.', icon: Waves },
]

export const layoutCategories = [
  'Dashboards',
  'Settings',
  'User Management',
  'Forms',
  'Authentication',
  'Admin Tables',
  'Permissions',
  'Onboarding',
  'Profile',
  'Analytics',
  'App Shell',
  'Master–Detail',
  'Commerce',
  'States',
] as const

export interface ReferenceCategory {
  id: string
  name: string
}

export const referenceCategories: ReferenceCategory[] = [
  { id: 'product-ui', name: 'Product UI' },
  { id: 'design-system', name: 'Design System' },
  { id: 'landing', name: 'Landing Page' },
  { id: 'motion', name: 'Motion' },
  { id: 'typography', name: 'Typography' },
  { id: 'color', name: 'Color' },
  { id: 'accessibility', name: 'Accessibility' },
  { id: 'documentation', name: 'Documentation' },
  { id: 'illustration', name: 'Illustration' },
  { id: 'other', name: 'Other' },
]

export const findComponentCategory = (id: string) => componentCategories.find((c) => c.id === id)
export const findAnimationCategory = (id: string) => animationCategories.find((c) => c.id === id)
export const findReferenceCategory = (id: string) => referenceCategories.find((c) => c.id === id)
