import { HugeiconsIcon } from '@hugeicons/react'
import { ArchiveIcon, ArrowDown01Icon, Copy01Icon, Delete02Icon, FolderImportIcon, PencilEdit01Icon, Share08Icon } from '@hugeicons/core-free-icons'
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Button } from '../button/Button'
import { DropdownMenu, type MenuEntry } from './DropdownMenu'
import { Breadcrumbs } from '../breadcrumbs/Breadcrumbs'
import { Pagination } from '../pagination/Pagination'
import type { Align, Side } from '../_shared/floating'

interface MenuDemoProps {
  side: Side
  align: Align
  shortcuts: boolean
  checkboxes: boolean
  radios: boolean
  submenus: boolean
}

export const dropdownDefinition = defineComponent<MenuDemoProps>({
  id: 'dropdown-menu',
  name: 'Menu suspenso',
  term: 'Dropdown menu',
  description: 'Botão que abre uma lista de ações, com ícones, atalhos, opções de marcar, escolha única entre opções, submenus, títulos de grupo e ações destrutivas. Funciona todo pelo teclado, e digitar o começo de um nome leva direto ao item.',
  category: 'dropdowns',
  tags: ['menu', 'ações', 'mais opções', 'teclado', 'submenu', 'escolha única', 'rádio', 'busca por digitação', 'dropdown'],
  addedAt: '2026-11-14T10:46:00Z',
  files: [
    { name: 'DropdownMenu.tsx', path: 'components/dropdown-menu/DropdownMenu.tsx' },
    { name: 'floating.ts', path: 'components/_shared/floating.ts' },
    { name: 'Button.tsx', path: 'components/button/Button.tsx' },
  ],
  reference: { label: 'WAI-ARIA APG: botão de menu', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/' },
  defaultProps: { side: 'bottom', align: 'start', shortcuts: true, checkboxes: true, radios: false, submenus: true },
  controls: {
    side: { type: 'segmented', label: 'Lado', options: options('top', 'bottom', 'left', 'right') },
    align: { type: 'segmented', label: 'Alinhamento', options: options('start', 'center', 'end') },
    shortcuts: { type: 'boolean', label: 'Mostrar atalhos' },
    checkboxes: { type: 'boolean', label: 'Itens de marcar' },
    radios: { type: 'boolean', label: 'Escolha única', description: '“Ordenar por”: só uma opção fica marcada de cada vez' },
    submenus: { type: 'boolean', label: 'Submenus', description: '“Mover para” e “Compartilhar” abrem um segundo nível' },
  },
  variants: [
    { name: 'Ações', props: { checkboxes: false, submenus: false } },
    { name: 'Com opções', props: { checkboxes: true, submenus: false } },
    { name: 'Com submenus', props: { checkboxes: false, submenus: true } },
    { name: 'Com escolha única', props: { checkboxes: false, radios: true, submenus: false } },
  ],
  Preview: ({ side, align, shortcuts, checkboxes, radios, submenus }) => {
    const [pinned, setPinned] = useSyncedState(true)
    const [order, setOrder] = useSyncedState('recent')
    const [notify, setNotify] = useSyncedState(false)
    const [last, setLast] = useSyncedState<string | null>(null)
    const k = (s: string) => (shortcuts ? s : undefined)
    const items: MenuEntry[] = [
      { type: 'label', label: 'Projeto' },
      { label: 'Renomear', icon: <HugeiconsIcon icon={PencilEdit01Icon} aria-hidden />, shortcut: k('R'), onSelect: () => setLast('Renomear') },
      { label: 'Duplicar', icon: <HugeiconsIcon icon={Copy01Icon} aria-hidden />, shortcut: k('⌘D'), onSelect: () => setLast('Duplicar') },
      ...(submenus
        ? ([
            {
              type: 'submenu',
              label: 'Mover para',
              icon: <HugeiconsIcon icon={FolderImportIcon} aria-hidden />,
              items: [
                { type: 'label', label: 'Pastas' },
                { label: 'Design', onSelect: () => setLast('Mover para Design') },
                { label: 'Documentos', onSelect: () => setLast('Mover para Documentos') },
                { label: 'Rascunhos', onSelect: () => setLast('Mover para Rascunhos') },
                { label: 'Arquivados', onSelect: () => setLast('Mover para Arquivados') },
              ],
            },
            {
              type: 'submenu',
              label: 'Compartilhar',
              icon: <HugeiconsIcon icon={Share08Icon} aria-hidden />,
              items: [
                { label: 'Copiar link', onSelect: () => setLast('Copiar link') },
                { label: 'Convidar pessoas…', onSelect: () => setLast('Convidar pessoas') },
                { label: 'Publicar na web', onSelect: () => setLast('Publicar na web') },
              ],
            },
          ] as MenuEntry[])
        : ([{ label: 'Compartilhar', icon: <HugeiconsIcon icon={Share08Icon} aria-hidden />, onSelect: () => setLast('Compartilhar') }] as MenuEntry[])),
      ...(checkboxes
        ? ([
            { type: 'separator' },
            { type: 'checkbox', label: 'Fixar na barra lateral', checked: pinned, onCheckedChange: setPinned },
            { type: 'checkbox', label: 'Avisar ao publicar', checked: notify, onCheckedChange: setNotify },
          ] as MenuEntry[])
        : []),
      ...(radios
        ? ([
            { type: 'separator' },
            {
              type: 'radio-group',
              label: 'Ordenar por',
              value: order,
              onValueChange: setOrder,
              options: [
                { value: 'recent', label: 'Mais recentes' },
                { value: 'name', label: 'Nome' },
                { value: 'size', label: 'Tamanho' },
              ],
            },
          ] as MenuEntry[])
        : []),
      { type: 'separator' },
      { label: 'Arquivar', icon: <HugeiconsIcon icon={ArchiveIcon} aria-hidden />, disabled: true, onSelect: () => {} },
      { label: 'Excluir', icon: <HugeiconsIcon icon={Delete02Icon} aria-hidden />, shortcut: k('⌫'), destructive: true, onSelect: () => setLast('Excluir') },
    ]
    return (
      <div className="flex flex-col items-center gap-3">
        <DropdownMenu items={items} side={side} align={align}>
          <Button variant="secondary" rightIcon={<HugeiconsIcon icon={ArrowDown01Icon} aria-hidden />}>
            Ações
          </Button>
        </DropdownMenu>
        <span className="text-xs text-fg-subtle" aria-live="polite">
          {last ? `Escolhido: ${last}` : 'Abra com um clique, Enter ou ↓'}
        </span>
      </div>
    )
  },
  usage: (p) =>
    (p.radios ? `import { useState } from 'react'\n` : '') +
    `import { HugeiconsIcon } from '@hugeicons/react'\nimport { Delete02Icon, PencilEdit01Icon } from '@hugeicons/core-free-icons'\nimport { DropdownMenu, type MenuEntry } from './DropdownMenu'\nimport { Button } from './Button'\n\n` +
    (p.radios ? `const [order, setOrder] = useState('recent')\n` : '') +
    `const items: MenuEntry[] = [\n  { label: 'Renomear', icon: <HugeiconsIcon icon={PencilEdit01Icon} aria-hidden />, shortcut: 'R', onSelect: rename },\n  { type: 'separator' },\n` +
    (p.radios
      ? `  {\n    type: 'radio-group',\n    label: 'Ordenar por',\n    value: order,\n    onValueChange: setOrder,\n    options: [\n      { value: 'recent', label: 'Mais recentes' },\n      { value: 'name', label: 'Nome' },\n    ],\n  },\n  { type: 'separator' },\n`
      : '') +
    `  { label: 'Excluir', icon: <HugeiconsIcon icon={Delete02Icon} aria-hidden />, destructive: true, onSelect: remove },\n]\n\n` +
    jsx('DropdownMenu', { items: raw('items'), side: p.side, align: p.align }, { defaults: { side: 'bottom', align: 'start' }, children: '<Button>Ações</Button>' }),
  a11y: [
    '↑ ↓ Home End movem, Enter ou Espaço acionam e Esc fecha um nível, devolvendo o foco para onde você estava.',
    'Submenus: o item tem aria-haspopup e aria-expanded; → ou Enter abrem o submenu e põem o foco nele, ← ou Esc voltam. Com o mouse, eles abrem depois de um pequeno atraso e continuam abertos enquanto o ponteiro passa por outros itens.',
    'Busca por digitação: digite o começo do nome (“co” → Compartilhar) ou repita uma letra para passar pelos itens que começam com ela.',
    'Itens de marcar usam role="menuitemcheckbox", e o menu continua aberto ao marcar ou desmarcar.',
    'Escolha única (radio-group): as opções usam role="menuitemradio" com aria-checked, dentro de um role="group" nomeado pelo título do grupo. Só uma fica marcada, e o menu continua aberto ao trocar.',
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
  name: 'Trilha e paginação',
  term: 'Breadcrumbs and pagination',
  description: 'Mostra onde a pessoa está no site e permite avançar pelas páginas de uma lista. A trilha recolhe os itens do meio quando fica longa, e a paginação mostra números ou só anterior e próximo.',
  category: 'navigation',
  tags: ['trilha', 'breadcrumb', 'paginação', 'navegação', 'páginas', 'pagination'],
  addedAt: '2026-11-14T10:48:00Z',
  files: [
    { name: 'Breadcrumbs.tsx', path: 'components/breadcrumbs/Breadcrumbs.tsx' },
    { name: 'Pagination.tsx', path: 'components/pagination/Pagination.tsx' },
  ],
  reference: { label: 'WAI-ARIA APG: trilha de navegação', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/' },
  defaultProps: { separator: 'chevron', maxItems: 4, paginationVariant: 'numbered', pageCount: 20 },
  controls: {
    separator: { type: 'segmented', label: 'Separador', options: options('chevron', 'slash', 'dot') },
    maxItems: { type: 'number', label: 'Máximo de itens na trilha', min: 0, max: 6, description: '0 mostra sempre todos' },
    paginationVariant: { type: 'segmented', label: 'Paginação', options: [{ value: 'numbered', label: 'Com números' }, { value: 'simple', label: 'Simples' }] },
    pageCount: { type: 'number', label: 'Páginas', min: 1, max: 50 },
  },
  variants: [
    { name: 'Padrão', props: {} },
    { name: 'Barra e paginação simples', props: { separator: 'slash', paginationVariant: 'simple' } },
  ],
  Preview: ({ separator, maxItems, paginationVariant, pageCount }) => {
    const [page, setPage] = useSyncedState(6)
    return (
      <div className="flex flex-col items-center gap-8">
        <Breadcrumbs
          separator={separator}
          maxItems={maxItems}
          items={[
            { label: 'Espaço de trabalho', href: '#' },
            { label: 'Projetos', href: '#' },
            { label: 'loja-aurora', href: '#' },
            { label: 'Publicações', href: '#' },
            { label: 'Publicação de 14/11' },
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
  a11y: ['A trilha é um <nav> com nome e aria-current="page" no último item.', 'Os botões da paginação são lidos como “Página n”; a página atual tem aria-current.'],
})
