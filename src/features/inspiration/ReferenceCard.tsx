import { memo, type MouseEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Copy01Icon, Delete02Icon, LinkSquare02Icon, MoreHorizontalIcon, PencilEdit01Icon } from '@hugeicons/core-free-icons'
import { findReferenceCategory } from '~/catalog/categories'
import { Button, DropdownMenu } from '~/components/ui'
import type { Reference } from '~/data/types'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { cn, formatDate, hostname } from '~/lib/utils'
import { ReferenceCover } from './ReferenceCover'

/** What a reference card can do. Built once by the page, so memoized cards don't re-render for it. */
export interface ReferenceActions {
  open: (id: string) => void
  edit: (id: string) => void
  remove: (id: string) => void
  copyLink: (id: string) => void
  /** Filter the board by a tag (or stop filtering by it). */
  toggleTag: (tag: string) => void
}

interface ReferenceItemProps {
  reference: Reference
  /** Address of the board with this reference open (a real link: new tab, copy the address). */
  href: string
  actions: ReferenceActions
  /** Tags the board is filtered by: their chips show as pressed. */
  activeTags: string
  /** Filtered out: kept mounted, out of sight. */
  hidden?: boolean
}

const TAGS_SHOWN = 3

/** A plain click opens the panel in place; Ctrl, Cmd, Shift or the middle button open the link as usual. */
function openInPlace(e: MouseEvent<HTMLAnchorElement>, run: () => void) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  run()
}

function Menu({ reference, actions }: { reference: Reference; actions: ReferenceActions }) {
  return (
    <DropdownMenu
      align="end"
      items={[
        { label: 'Abrir o site', icon: <HugeiconsIcon icon={LinkSquare02Icon} aria-hidden />, onSelect: () => window.open(reference.url, '_blank', 'noopener,noreferrer') },
        { label: 'Copiar o link', icon: <HugeiconsIcon icon={Copy01Icon} aria-hidden />, onSelect: () => actions.copyLink(reference.id) },
        { label: 'Editar', icon: <HugeiconsIcon icon={PencilEdit01Icon} aria-hidden />, onSelect: () => actions.edit(reference.id) },
        { type: 'separator' as const },
        { label: 'Excluir', icon: <HugeiconsIcon icon={Delete02Icon} aria-hidden />, destructive: true, onSelect: () => actions.remove(reference.id) },
      ]}
    >
      <Button variant="ghost" size="icon-sm" aria-label={`Ações para ${reference.title}`}>
        <HugeiconsIcon icon={MoreHorizontalIcon} aria-hidden />
      </Button>
    </DropdownMenu>
  )
}

function TagChips({ tags, actions, activeTags, limit = TAGS_SHOWN }: { tags: string[]; actions: ReferenceActions; activeTags: string; limit?: number }) {
  const active = activeTags ? activeTags.split(',') : []
  const shown = tags.slice(0, limit)
  return (
    <>
      {shown.map((t) => {
        const on = active.includes(t)
        return (
          <button
            key={t}
            type="button"
            aria-pressed={on}
            aria-label={`${on ? 'Deixar de filtrar' : 'Filtrar'} pela etiqueta ${t}`}
            onClick={() => actions.toggleTag(t)}
            className={cn(
              'relative z-10 inline-flex h-5 max-w-40 items-center rounded-md px-1.5 text-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-ring',
              on ? 'bg-primary/14 text-primary-emphasis' : 'bg-muted text-fg-muted hover:text-fg',
            )}
          >
            <span className="truncate">{t}</span>
          </button>
        )
      })}
      {tags.length > shown.length && <span className="text-2xs text-fg-subtle tabular-nums">+{tags.length - shown.length}</span>}
    </>
  )
}

/**
 * Board card: cover, name, site, description, category and tags. Same anatomy
 * as the library cards (title, technical line in mono, two lines of text,
 * category as an inscription). The whole card opens the reference; the star,
 * the menu and the tags sit above that link.
 */
export const ReferenceCard = memo(function ReferenceCard({ reference: r, href, actions, activeTags, hidden }: ReferenceItemProps) {
  const category = findReferenceCategory(r.category)
  return (
    <article hidden={hidden} className="group cv-auto relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-highlight),var(--shadow-xs)] transition-colors duration-200 hover:border-border-strong has-[a.card-link:focus-visible]:outline-2 has-[a.card-link:focus-visible]:outline-ring">
      <ReferenceCover reference={r} className="aspect-[16/10] w-full border-b border-border" />
      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="flex items-start gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h3 className="truncate text-sm font-medium text-fg">
              <a href={href} onClick={(e) => openInPlace(e, () => actions.open(r.id))} className="card-link outline-none after:absolute after:inset-0">
                {r.title}
              </a>
            </h3>
            <span translate="no" className="truncate font-mono text-2xs text-fg-subtle">
              {hostname(r.url)}
            </span>
          </div>
          <div className="relative z-10 -mt-1 -mr-1.5 flex shrink-0 items-center">
            <FavoriteButton kind="reference" id={r.id} name={r.title} />
            <Menu reference={r} actions={actions} />
          </div>
        </div>
        {r.description && <p className="line-clamp-2 text-sm text-fg-muted">{r.description}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2">
          <span className="inscription mr-0.5 text-fg-subtle">{category?.name ?? 'Outros'}</span>
          <TagChips tags={r.tags} actions={actions} activeTags={activeTags} />
        </div>
      </div>
    </article>
  )
})

/** Compact row of the list view: thumbnail, name, site, category and date; tags from md up. The whole row opens it. */
export const ReferenceRow = memo(function ReferenceRow({ reference: r, href, actions, activeTags, hidden }: ReferenceItemProps) {
  const category = findReferenceCategory(r.category)
  return (
    <li hidden={hidden} className="relative flex items-center gap-3 px-3 py-2.5 transition-colors duration-150 hover:bg-muted/40 has-[a.card-link:focus-visible]:outline-2 has-[a.card-link:focus-visible]:-outline-offset-2 has-[a.card-link:focus-visible]:outline-ring">
      <ReferenceCover reference={r} compact className="h-12 w-20 shrink-0 rounded-md border border-border" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h3 className="truncate text-sm font-medium text-fg">
          <a href={href} onClick={(e) => openInPlace(e, () => actions.open(r.id))} className="card-link outline-none after:absolute after:inset-0">
            {r.title}
          </a>
        </h3>
        <span className="truncate text-xs text-fg-subtle">
          <span translate="no" className="font-mono">
            {hostname(r.url)}
          </span>{' '}
          · {category?.name ?? 'Outros'} · {formatDate(r.createdAt)}
        </span>
      </div>
      <div className="hidden max-w-[45%] flex-wrap items-center justify-end gap-1.5 md:flex">
        <TagChips tags={r.tags} actions={actions} activeTags={activeTags} />
      </div>
      <div className="relative z-10 flex shrink-0 items-center">
        <FavoriteButton kind="reference" id={r.id} name={r.title} />
        <Menu reference={r} actions={actions} />
      </div>
    </li>
  )
})
