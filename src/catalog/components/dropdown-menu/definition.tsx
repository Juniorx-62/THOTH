import { Archive, ChevronDown, Copy, FolderInput, Pencil, Share2, Trash2 } from 'lucide-react'
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Button } from '../button/Button'
import { DropdownMenu, type MenuEntry } from './DropdownMenu'
import { Breadcrumbs } from '../breadcrumbs/Breadcrumbs'
import { Pagination } from '../pagination/Pagination'
import type { Align, Side } from '../_shared/floating'
import source from './DropdownMenu.tsx?raw'
import floating from '../_shared/floating.ts?raw'
import breadcrumbsSource from '../breadcrumbs/Breadcrumbs.tsx?raw'
import paginationSource from '../pagination/Pagination.tsx?raw'

interface MenuDemoProps {
  side: Side
  align: Align
  shortcuts: boolean
  checkboxes: boolean
  submenus: boolean
}

export const dropdownDefinition = defineComponent<MenuDemoProps>({
  id: 'dropdown-menu',
  name: 'Dropdown Menu',
  description: 'Menu button with icons, shortcuts, checkbox items, submenus, labels and destructive actions — full keyboard model and multi-letter typeahead.',
  category: 'dropdowns',
  tags: ['menu', 'actions', 'context', 'keyboard', 'overflow', 'submenu', 'typeahead'],
  addedAt: '2026-11-14T10:46:00Z',
  files: [
    { name: 'DropdownMenu.tsx', source },
    { name: 'floating.ts', source: floating },
  ],
  reference: { label: 'WAI-ARIA APG — Menu Button', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/' },
  defaultProps: { side: 'bottom', align: 'start', shortcuts: true, checkboxes: true, submenus: true },
  controls: {
    side: { type: 'segmented', label: 'Side', options: options('top', 'bottom', 'left', 'right') },
    align: { type: 'segmented', label: 'Align', options: options('start', 'center', 'end') },
    shortcuts: { type: 'boolean', label: 'Shortcut hints' },
    checkboxes: { type: 'boolean', label: 'Checkbox items' },
    submenus: { type: 'boolean', label: 'Submenus', description: '“Move to” and “Share” open a second level' },
  },
  variants: [
    { name: 'Actions', props: { checkboxes: false, submenus: false } },
    { name: 'With options', props: { checkboxes: true, submenus: false } },
    { name: 'With submenus', props: { checkboxes: false, submenus: true } },
  ],
  Preview: ({ side, align, shortcuts, checkboxes, submenus }) => {
    const [pinned, setPinned] = useSyncedState(true)
    const [notify, setNotify] = useSyncedState(false)
    const [last, setLast] = useSyncedState<string | null>(null)
    const k = (s: string) => (shortcuts ? s : undefined)
    const items: MenuEntry[] = [
      { type: 'label', label: 'Project' },
      { label: 'Rename', icon: <Pencil />, shortcut: k('R'), onSelect: () => setLast('Rename') },
      { label: 'Duplicate', icon: <Copy />, shortcut: k('⌘D'), onSelect: () => setLast('Duplicate') },
      ...(submenus
        ? ([
            {
              type: 'submenu',
              label: 'Move to',
              icon: <FolderInput />,
              items: [
                { type: 'label', label: 'Folders' },
                { label: 'Design', onSelect: () => setLast('Move to Design') },
                { label: 'Docs', onSelect: () => setLast('Move to Docs') },
                { label: 'Drafts', onSelect: () => setLast('Move to Drafts') },
                { label: 'Archive', onSelect: () => setLast('Move to Archive') },
              ],
            },
            {
              type: 'submenu',
              label: 'Share',
              icon: <Share2 />,
              items: [
                { label: 'Copy link', onSelect: () => setLast('Copy link') },
                { label: 'Invite people…', onSelect: () => setLast('Invite people') },
                { label: 'Publish to web', onSelect: () => setLast('Publish to web') },
              ],
            },
          ] as MenuEntry[])
        : ([{ label: 'Share', icon: <Share2 />, onSelect: () => setLast('Share') }] as MenuEntry[])),
      ...(checkboxes
        ? ([
            { type: 'separator' },
            { type: 'checkbox', label: 'Pin to sidebar', checked: pinned, onCheckedChange: setPinned },
            { type: 'checkbox', label: 'Notify on deploy', checked: notify, onCheckedChange: setNotify },
          ] as MenuEntry[])
        : []),
      { type: 'separator' },
      { label: 'Archive', icon: <Archive />, disabled: true, onSelect: () => {} },
      { label: 'Delete', icon: <Trash2 />, shortcut: k('⌫'), destructive: true, onSelect: () => setLast('Delete') },
    ]
    return (
      <div className="flex flex-col items-center gap-3">
        <DropdownMenu items={items} side={side} align={align}>
          <Button variant="secondary" rightIcon={<ChevronDown />}>
            Actions
          </Button>
        </DropdownMenu>
        <span className="text-xs text-fg-subtle" aria-live="polite">
          {last ? `Selected: ${last}` : 'Open with click, Enter or ↓'}
        </span>
      </div>
    )
  },
  usage: (p) =>
    `import { DropdownMenu, type MenuEntry } from './DropdownMenu'\n\nconst items: MenuEntry[] = [\n  { label: 'Rename', icon: <Pencil />, shortcut: 'R', onSelect: rename },\n  { type: 'separator' },\n  { label: 'Delete', icon: <Trash2 />, destructive: true, onSelect: remove },\n]\n\n` +
    jsx('DropdownMenu', { items: raw('items'), side: p.side, align: p.align }, { defaults: { side: 'bottom', align: 'start' }, children: '<Button>Actions</Button>' }),
  a11y: [
    '↑ ↓ Home End move, Enter/Space activate, Esc closes one level and refocuses where you were.',
    'Submenus: the item has aria-haspopup and aria-expanded; → or Enter opens and focuses it, ← or Esc returns. On hover they open after a short delay and stay open while the pointer crosses other items.',
    'Typeahead: type a label prefix ("ar" → Archive), or repeat a letter to cycle between items that start with it.',
    'Checkbox items use role="menuitemcheckbox" and stay open when toggled.',
  ],
})

interface NavDemoProps {
  separator: 'chevron' | 'slash' | 'dot'
  maxItems: number
  paginationVariant: 'numbered' | 'simple'
  pageCount: number
}

export const navigationDefinition = defineComponent<NavDemoProps>({
  id: 'breadcrumbs-pagination',
  name: 'Breadcrumbs & Pagination',
  description: 'Location and paging patterns: collapsible breadcrumbs with router-agnostic links, and windowed pagination.',
  category: 'navigation',
  tags: ['breadcrumb', 'pagination', 'wayfinding', 'pager'],
  addedAt: '2026-11-14T10:48:00Z',
  files: [
    { name: 'Breadcrumbs.tsx', source: breadcrumbsSource },
    { name: 'Pagination.tsx', source: paginationSource },
  ],
  reference: { label: 'WAI-ARIA APG — Breadcrumb', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/' },
  defaultProps: { separator: 'chevron', maxItems: 4, paginationVariant: 'numbered', pageCount: 20 },
  controls: {
    separator: { type: 'segmented', label: 'Separator', options: options('chevron', 'slash', 'dot') },
    maxItems: { type: 'number', label: 'Max crumbs', min: 0, max: 6, description: '0 disables collapsing' },
    paginationVariant: { type: 'segmented', label: 'Pagination', options: options('numbered', 'simple') },
    pageCount: { type: 'number', label: 'Pages', min: 1, max: 50 },
  },
  variants: [
    { name: 'Default', props: {} },
    { name: 'Slash, simple pager', props: { separator: 'slash', paginationVariant: 'simple' } },
  ],
  Preview: ({ separator, maxItems, paginationVariant, pageCount }) => {
    const [page, setPage] = useSyncedState(6)
    return (
      <div className="flex flex-col items-center gap-8">
        <Breadcrumbs
          separator={separator}
          maxItems={maxItems}
          items={[
            { label: 'Workspace', href: '#' },
            { label: 'Projects', href: '#' },
            { label: 'thoth-web', href: '#' },
            { label: 'Deployments', href: '#' },
            { label: 'dpl_8fK2' },
          ]}
          renderLink={(c, cls) => (
            <a href={c.href} className={cls} onClick={(e) => e.preventDefault()}>
              {c.label}
            </a>
          )}
        />
        <Pagination page={Math.min(page, pageCount)} pageCount={pageCount} onPageChange={setPage} variant={paginationVariant} />
      </div>
    )
  },
  usage: (p) =>
    `import { Breadcrumbs } from './Breadcrumbs'\nimport { Pagination } from './Pagination'\n\n` +
    jsx('Breadcrumbs', { items: raw('crumbs'), separator: p.separator, maxItems: p.maxItems }, { defaults: { separator: 'chevron', maxItems: 0 } }) +
    '\n' +
    jsx('Pagination', { page: raw('page'), pageCount: p.pageCount, onPageChange: raw('setPage'), variant: p.paginationVariant }, { defaults: { variant: 'numbered' } }),
  a11y: ['Breadcrumb is a labelled <nav> with aria-current="page" on the last item.', 'Pagination buttons are labelled “Page n”; the current page has aria-current.'],
})
