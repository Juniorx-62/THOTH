import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  File02Icon,
  FileBracesIcon,
  FileCodeIcon,
  FileEmpty02Icon,
  FileImageIcon,
  FileLockedIcon,
  FileMusicIcon,
  FileSpreadsheetIcon,
  FileVideoIcon,
  FileZipIcon,
  Folder01Icon,
  FolderOpenIcon,
  MinusSignIcon,
  Tick02Icon,
} from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface TreeNode {
  id: string
  label: string
  /** folder or file. Leave it out: nodes with children are folders. */
  type?: 'folder' | 'file'
  /** Custom icon. By default folders get a folder and files an icon for their extension. */
  icon?: ReactNode
  children?: TreeNode[]
  /** Text at the end of the row, e.g. "12 KB". */
  meta?: ReactNode
  disabled?: boolean
}

export interface TreeViewProps {
  nodes: TreeNode[]
  'aria-label': string
  /** single: one item selected by click, Enter or Space. checkbox: a checkbox per item; folders show a partial state. */
  selectionMode?: 'single' | 'checkbox'
  selected?: string | null
  onSelectedChange?: (id: string) => void
  /** Checkbox mode: ids of the checked files (and empty folders). Folder states come from their contents. */
  checked?: string[]
  onCheckedChange?: (ids: string[]) => void
  /** Open folders (controlled). */
  expanded?: string[]
  defaultExpanded?: string[]
  onExpandedChange?: (ids: string[]) => void
  /** Vertical lines that show which folder each row belongs to. */
  guides?: boolean
  density?: 'compact' | 'comfortable'
  /** Enter or double-click on a file. */
  onOpen?: (node: TreeNode) => void
  className?: string
}

interface Visible {
  node: TreeNode
  depth: number
  parentId: string | null
}

const extIcons: Array<[RegExp, IconSvgElement, string]> = [
  [/\.(tsx?|jsx?|mjs|css|scss|html?|vue|svelte|py|rb|go|rs|java|php)$/i, FileCodeIcon, 'text-chart-1'],
  [/\.json$/i, FileBracesIcon, 'text-chart-2'],
  [/\.(png|jpe?g|gif|svg|webp|avif|ico)$/i, FileImageIcon, 'text-chart-3'],
  [/\.(csv|xlsx?|ods|numbers)$/i, FileSpreadsheetIcon, 'text-chart-4'],
  [/\.(zip|rar|7z|tar|gz)$/i, FileZipIcon, 'text-chart-5'],
  [/\.(mp4|mov|webm|mkv)$/i, FileVideoIcon, 'text-chart-3'],
  [/\.(mp3|wav|ogg|flac)$/i, FileMusicIcon, 'text-chart-3'],
  [/(^|\.)env(\.|$)|\.(pem|key)$/i, FileLockedIcon, 'text-warning'],
  [/\.(md|mdx|txt|pdf|docx?|odt|rtf)$/i, File02Icon, 'text-fg-muted'],
]

const isFolder = (n: TreeNode) => n.type === 'folder' || (n.type === undefined && !!n.children)
const hasChildren = (n: TreeNode) => !!n.children?.length

/** Default icon: an open or closed folder, or a file icon picked by extension. */
function defaultIcon(node: TreeNode, open: boolean) {
  if (isFolder(node)) {
    const Icon = open ? FolderOpenIcon : Folder01Icon
    return <HugeiconsIcon icon={Icon} aria-hidden className="text-primary-emphasis" />
  }
  const match = extIcons.find(([re]) => re.test(node.label))
  const Icon = match?.[1] ?? FileEmpty02Icon
  return <HugeiconsIcon icon={Icon} aria-hidden className={match?.[2] ?? 'text-fg-subtle'} />
}

// Typing "a" also finds "Área".
const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR')

/**
 * File and folder tree (WAI-ARIA tree view). Folders open and close; items are
 * selected one at a time or checked with checkboxes, where a folder shows a
 * partial state when only part of it is checked. Keyboard: ↑ ↓ move, → opens
 * or goes into a folder, ← closes or goes back to the parent, Home End, * opens
 * every folder at the same level, and typing letters jumps to an item.
 */
export function TreeView({
  nodes,
  'aria-label': ariaLabel,
  selectionMode = 'single',
  selected: selectedProp,
  onSelectedChange,
  checked = [],
  onCheckedChange,
  expanded: expandedProp,
  defaultExpanded = [],
  onExpandedChange,
  guides = false,
  density = 'comfortable',
  onOpen,
  className,
}: TreeViewProps) {
  const reduce = useReducedMotion()
  const treeRef = useRef<HTMLUListElement>(null)
  const [innerExpanded, setInnerExpanded] = useState(defaultExpanded)
  const expanded = expandedProp ?? innerExpanded
  const [innerSelected, setInnerSelected] = useState<string | null>(null)
  const selected = selectedProp !== undefined ? selectedProp : innerSelected
  const [focusId, setFocusId] = useState<string | null>(null)
  const typed = useRef({ text: '', at: 0 })

  const setExpanded = (ids: string[]) => {
    if (!expandedProp) setInnerExpanded(ids)
    onExpandedChange?.(ids)
  }
  const setOpen = (id: string, open: boolean) => {
    if (open === expanded.includes(id)) return
    setExpanded(open ? [...expanded, id] : expanded.filter((x) => x !== id))
  }
  const select = (id: string) => {
    if (selectedProp === undefined) setInnerSelected(id)
    onSelectedChange?.(id)
  }

  /* Structure ----------------------------------------------------------------- */
  const visible = useMemo(() => {
    const out: Visible[] = []
    const walk = (list: TreeNode[], depth: number, parentId: string | null) => {
      for (const node of list) {
        out.push({ node, depth, parentId })
        if (hasChildren(node) && expanded.includes(node.id)) walk(node.children!, depth + 1, node.id)
      }
    }
    walk(nodes, 0, null)
    return out
  }, [nodes, expanded])

  // Checkbox state of every node: files from `checked`, folders from what they hold.
  const { state, leaves } = useMemo(() => {
    const on = new Set(checked)
    const stateMap = new Map<string, 'checked' | 'unchecked' | 'mixed'>()
    const leafMap = new Map<string, string[]>()
    const walk = (node: TreeNode): string[] => {
      if (!hasChildren(node)) {
        const own = node.disabled ? [] : [node.id]
        leafMap.set(node.id, own)
        stateMap.set(node.id, on.has(node.id) ? 'checked' : 'unchecked')
        return own
      }
      const all = node.children!.flatMap(walk)
      leafMap.set(node.id, all)
      const count = all.filter((id) => on.has(id)).length
      stateMap.set(node.id, count === 0 ? 'unchecked' : count === all.length ? 'checked' : 'mixed')
      return all
    }
    nodes.forEach(walk)
    return { state: stateMap, leaves: leafMap }
  }, [nodes, checked])

  const toggleCheck = (node: TreeNode) => {
    if (node.disabled) return
    const ids = leaves.get(node.id) ?? []
    const next = new Set(checked)
    if (state.get(node.id) === 'checked') ids.forEach((id) => next.delete(id))
    else ids.forEach((id) => next.add(id))
    onCheckedChange?.([...next])
  }

  /* Focus (roving tabindex) ----------------------------------------------------- */
  // The tab stop: the focused item if visible, else the selected one, else the first.
  const visibleIds = new Set(visible.map((v) => v.node.id))
  const tabStop =
    (focusId && visibleIds.has(focusId) && focusId) || (selected && visibleIds.has(selected) && selected) || visible[0]?.node.id

  const focusItem = (id: string | undefined) => {
    if (!id) return
    setFocusId(id)
    treeRef.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus()
  }

  const activate = (node: TreeNode) => {
    if (node.disabled) return
    if (selectionMode === 'checkbox') return toggleCheck(node)
    select(node.id)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const id = (e.target as HTMLElement).closest<HTMLElement>('[role="treeitem"]')?.dataset.id
    const i = visible.findIndex((v) => v.node.id === id)
    if (i < 0) return
    const { node, parentId } = visible[i]
    const parent = hasChildren(node)
    const open = expanded.includes(node.id)

    switch (e.key) {
      case 'ArrowDown':
        focusItem(visible[i + 1]?.node.id)
        break
      case 'ArrowUp':
        focusItem(visible[i - 1]?.node.id)
        break
      case 'ArrowRight':
        if (parent && !open) setOpen(node.id, true)
        else if (parent) focusItem(visible[i + 1]?.node.id)
        break
      case 'ArrowLeft':
        if (parent && open) setOpen(node.id, false)
        else if (parentId) focusItem(parentId)
        break
      case 'Home':
        focusItem(visible[0]?.node.id)
        break
      case 'End':
        focusItem(visible[visible.length - 1]?.node.id)
        break
      case 'Enter':
        // Default action: folders open and close, files are chosen and opened.
        if (parent) setOpen(node.id, !open)
        else if (!node.disabled) {
          if (selectionMode === 'single') select(node.id)
          onOpen?.(node)
        }
        break
      case ' ':
        activate(node)
        break
      case '*': {
        // Open every folder at this level.
        const siblings = visible.filter((v) => v.parentId === parentId && hasChildren(v.node)).map((v) => v.node.id)
        setExpanded([...new Set([...expanded, ...siblings])])
        break
      }
      default: {
        if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return
        // Typeahead: letters typed in quick succession jump to the next match.
        const now = Date.now()
        const t = typed.current
        t.text = now - t.at > 600 ? e.key : t.text + e.key
        t.at = now
        const query = fold(t.text)
        const start = t.text.length === 1 ? i + 1 : i
        for (let k = 0; k < visible.length; k++) {
          const v = visible[(start + k) % visible.length]
          if (fold(v.node.label).startsWith(query)) {
            focusItem(v.node.id)
            break
          }
        }
      }
    }
    e.preventDefault()
  }

  /* Rows --------------------------------------------------------------------------- */
  const rowHeight = density === 'compact' ? 'h-7' : 'h-8'
  const indent = 16

  const onRowClick = (e: MouseEvent, node: TreeNode) => {
    focusItem(node.id)
    if (node.disabled) return
    if (selectionMode === 'checkbox') return toggleCheck(node)
    select(node.id)
    if (hasChildren(node) && e.detail <= 1) setOpen(node.id, !expanded.includes(node.id))
  }

  const renderNodes = (list: TreeNode[], depth: number): ReactNode =>
    list.map((node, index) => {
      const parent = hasChildren(node)
      const open = parent && expanded.includes(node.id)
      const isSelected = selectionMode === 'single' && selected === node.id
      const check = selectionMode === 'checkbox' ? state.get(node.id) : undefined
      const pad = 8 + depth * indent
      return (
        <li
          key={node.id}
          role="treeitem"
          data-id={node.id}
          aria-level={depth + 1}
          aria-setsize={list.length}
          aria-posinset={index + 1}
          aria-expanded={parent ? open : undefined}
          aria-selected={selectionMode === 'single' ? isSelected : undefined}
          aria-checked={check ? (check === 'mixed' ? 'mixed' : check === 'checked') : undefined}
          aria-disabled={node.disabled || undefined}
          tabIndex={node.id === tabStop ? 0 : -1}
          onFocus={(e) => {
            if (e.target === e.currentTarget) setFocusId(node.id)
          }}
          className="outline-none [&:focus-visible>[data-row]]:outline-2 [&:focus-visible>[data-row]]:-outline-offset-2 [&:focus-visible>[data-row]]:outline-ring"
        >
          <div
            data-row
            onClick={(e) => onRowClick(e, node)}
            onDoubleClick={() => !parent && !node.disabled && onOpen?.(node)}
            style={{ paddingLeft: pad }}
            className={cx(
              'relative flex cursor-default items-center gap-1.5 rounded-md pr-2 text-sm select-none',
              rowHeight,
              node.disabled ? 'opacity-45' : 'cursor-pointer',
              isSelected ? 'bg-primary/12 text-fg' : 'text-fg-muted hover:bg-muted/60 hover:text-fg',
              check === 'checked' && 'text-fg',
            )}
          >
            {parent ? (
              <span
                aria-hidden
                onClick={(e) => {
                  // The arrow only opens and closes; it never selects or checks.
                  e.stopPropagation()
                  focusItem(node.id)
                  setOpen(node.id, !open)
                }}
                className="-ml-1 grid size-5 shrink-0 place-items-center rounded text-fg-subtle hover:bg-muted hover:text-fg"
              >
                <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className={cx('size-3.5 transition-transform duration-150 motion-reduce:transition-none', open && 'rotate-90')} />
              </span>
            ) : (
              <span aria-hidden className="-ml-1 size-5 shrink-0" />
            )}
            {check && (
              <span
                aria-hidden
                className={cx(
                  'grid size-4 shrink-0 place-items-center rounded-[5px] border transition-colors',
                  check === 'unchecked' ? 'border-border-strong bg-surface' : 'border-primary bg-primary text-primary-fg',
                )}
              >
                {check === 'checked' && <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-3" strokeWidth={3} />}
                {check === 'mixed' && <HugeiconsIcon icon={MinusSignIcon} aria-hidden className="size-3" strokeWidth={3} />}
              </span>
            )}
            <span aria-hidden className="grid size-4 shrink-0 place-items-center [&>svg]:size-4">
              {node.icon ?? defaultIcon(node, open)}
            </span>
            <span title={node.label} className={cx('min-w-0 flex-1 truncate', (isSelected || open) && 'text-fg')}>{node.label}</span>
            {node.meta !== undefined && <span className="shrink-0 font-mono text-2xs text-fg-subtle tabular-nums">{node.meta}</span>}
          </div>
          {parent && (
            <AnimatePresence initial={false}>
              {open && (
                <motion.ul
                  key="group"
                  role="group"
                  // Same values on the server and in the browser; reduced motion only changes the timing.
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.18, ease: [0.2, 0, 0, 1] }}
                  className={cx(
                    'relative overflow-hidden',
                    guides && 'before:pointer-events-none before:absolute before:inset-y-0.5 before:left-(--guide) before:w-px before:bg-border',
                  )}
                  // The guide runs under the folder's arrow.
                  style={guides ? ({ '--guide': `${pad + 5}px` } as CSSProperties) : undefined}
                >
                  {renderNodes(node.children!, depth + 1)}
                </motion.ul>
              )}
            </AnimatePresence>
          )}
        </li>
      )
    })

  return (
    <ul
      ref={treeRef}
      role="tree"
      aria-label={ariaLabel}
      aria-multiselectable={selectionMode === 'checkbox' || undefined}
      onKeyDown={onKeyDown}
      className={cx('flex flex-col', className)}
    >
      {renderNodes(nodes, 0)}
    </ul>
  )
}
